const User = require("../models/user.js");
const jwt = require('jsonwebtoken');
const logger = require('../config/logger.js');
const  global  = require("../../global.js");
const UserSession = require("../models/userSession.js");
const Company = require("../models/company.js");
const TemplateModel = require("../models/template.js");
const PageModel = require("../models/page.js");
const CampaignModel = require("../models/campaign.js");
const WorkspaceModel = require('../models/workspace');

exports.generateTempSessionId = async (req, res) => {
    try {
        if(!req.body.userId && !req.body.templateId){
            return res.status(400).send({ message: "User id is required" , status: 400});
        }
        const payload = {
            userId: req.body.userId,
            templateId: req.body.templateId,
            redirectTo: `${global.SECOND_FRONTEND_URL}/redirect`
        };
        const options = { expiresIn: '5m' }; // Token expires in 5 minutes
          
        const token = jwt.sign(payload, global.TEMP_TOKEN_SECRET, options);

        return res.status(200).json({ token: token, status: 200 });
    } catch (error) {
        logger.error(error);
        return res.status(500).json({ message: 'Internal server error' , status: 500 });
    }
}
exports.verifyRedirectedSession = async (req, res) => {
    try {
        const token = req.body.token;
        if (!token) {
            return res.status(400).send({ message: 'No token provided', status: 400 });
        }
        
        try {
            const decoded = jwt.verify(token, global.TEMP_TOKEN_SECRET);
            console.log(decoded)
            let templateId = decoded.templateId;
            const session = await UserSession.findOne({ user: decoded.userId });
            if(!session){
                return res.status(404).send({ message: 'User session not found', status: 404 });
            }
            const user = await User.findById(decoded.userId);
            let updatedUser = {};
            const company = await Company.findOne({ users: user._id });
    
            const campaign  = await campaignCreation(templateId, company._id)
            if (company) {
                updatedUser = {
                    ...user.toObject(),
                    company: company.toObject() 
                };

            }
            delete updatedUser?.user?.password;

            res.status(200).send( {  user: updatedUser, templateId: decoded.templateId, authToken: session.token, campaign: campaign, status: 200 });
        } catch (err) {
            logger.error(err);
            return res.status(401).send({message: "Invalid Token", status: 401 });
        }
       
    } catch (error) {
        logger.error(error);
        res.status(500).json({message: 'Internal server error', status: 500});
    }
};

async function campaignCreation (templateId, companyId) {
        try {
            //template Id in request body. 
            //Duplicate template pages, add new campaign by giving template id, new pages
            
            let updatedBody = { templates: templateId, company: companyId};
            const templateData = await TemplateModel.findById(templateId)
            .populate([
                {
                   path: 'pages'
                }
              ])
            .lean();
    
            if(!templateData){
                throw new Error('Template not found.');
            }
             
            // Duplicate the pages
            const newPages = await Promise.all(templateData.pages.map(async (page) => {
                // Remove the _id to allow Mongoose to assign a new one
                const { _id, ...pageData } = page;
                const newPage = new PageModel(pageData);
                return newPage.save();
             }));
            const campaignAttributes = defaultCampaignAttributes();
            updatedBody.name = 'untitled';
            updatedBody.coverImage = templateData?.templateImage;
            updatedBody.description = templateData?.description;
            updatedBody.attributes = campaignAttributes;
            const newCampaign = new CampaignModel({
                ...updatedBody,
                pages: newPages.map(page => page._id),
            });
           
            // try {
            //     let company = await updateCompanyUsage(req.body.companyId)   
            //     if(company){
                    await newCampaign.save();
            //     }
            // } catch (error) {
            //     throw new Error(error.message);
            // }
            const company = await Company.findById(companyId);
            if(company){
                //adding campaign in default workspace
                let userId = company.users[0];
                let workspace = await WorkspaceModel.findOne({'attributes.type': 'default', 'users': userId });
               
                if(workspace){
                    workspace.campaigns.push(newCampaign._id);
                    await workspace.save();
                }
            }  
    
            let campaignData = await CampaignModel.findById(newCampaign._id).populate([{ path: 'pages'}]).lean();
         
                
            return campaignData;
    
        } catch (error) {
            throw new Error(error);
        }
}

function defaultCampaignAttributes (){
    return {
        isFav: false,
        analytics: { 
            conversion: 0, 
            contacts: 0,
            status: [
                {
                    "count": 0,
                    "name": "New",
                    "color": "green"
                },
                {
                    "count": 0,
                    "name": "Reviewed",
                    "color": "blue"
                },
                {
                    "count": 0,
                    "name": "Interviewed",
                    "color": "purple"
                },
                {
                    "count": 0,
                    "name": "Offer Sent",
                    "color": "orange"
                },
                {
                    "count": 0,
                    "name": "Rejected",
                    "color": "red"
                },
    
                {
                    "count": 0,
                    "name": "Accepted",
                    "color": "gray"
                }
            ],
            visitorsPerMonth: {}
        }
    }
}
