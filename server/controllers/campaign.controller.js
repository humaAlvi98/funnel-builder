const CampaignModel = require('../models/campaign');
const TemplateModel = require('../models/template');
const PageModel = require('../models/page');
const logger = require('../config/logger');

exports.getAll = async (req, res) => {
    try {
        const campaigns = await CampaignModel.find()
        .populate([
            {
               path: 'pages'
            },
            {
               path: 'company',
            },
            {
               path: 'templates',
            }
          ])
        .lean();
        res.status(200).json({data: campaigns, status:200});
    } catch(error) {
        res.status(500).json({message: error.message, status: 500});
    }
};

//use template api
exports.createCampaign = async (req, res) => {
    try {
        //template Id in request body. 
        //Duplicate template pages, add new campaign by giving template id, new pages
        if(!req.body.templateId && !req.body.companyId){
            return res.status(400).json({ message: 'Template or company id is missing.', status: 400});
        }
        let updatedBody = { templates: req.body.templateId, company: req.body.companyId};
        const templateData = await TemplateModel.findById(req.body.templateId)
        .populate([
            {
               path: 'pages'
            }
          ])
        .lean();

        if(!templateData){
            return res.status(404).json({ message: 'Template not found.', status: 404});
        }
         
        // Duplicate the pages
        const newPages = await Promise.all(templateData.pages.map(async (page) => {
            // Remove the _id to allow Mongoose to assign a new one
            const { _id, ...pageData } = page;
            const newPage = new PageModel(pageData);
            return newPage.save();
         }));
      
        updatedBody.name = 'untitled';
        const newCampaign = new CampaignModel({
            ...updatedBody,
            pages: newPages.map(page => page._id),
        });
        await newCampaign.save();
        let campaignData = await CampaignModel.findById(newCampaign._id).populate([{ path: 'pages'}]).lean();
        res.status(200).json({ message: "Campaign created successfully. ", data: campaignData, status: 201});

    } catch (error) {
        logger.error(error);
        res.status(500).json({ message: 'Internal server error', status: 500});
    }
};

