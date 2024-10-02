const CampaignModel = require('../models/campaign');
const TemplateModel = require('../models/template');
const PageModel = require('../models/page');
const WorkspaceModel = require('../models/workspace');
const CompanyModel = require('../models/company');
const logger = require('../config/logger');
const { updateCompanyUsage, decrementCompanyUsage } = require('../utils/helpers/updateCompany');
const CampaignMetaDataModel = require('../models/campaignMetaData');
const { saveCustomActions } = require('../utils/helpers/customActions');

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
        if(!req.body.templateId || !req.body.companyId){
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
        const campaignAttributes = defaultCampaignAttributes();
        updatedBody.name = 'untitled';
        updatedBody.coverImage = templateData?.templateImage;
        updatedBody.description = templateData?.description;
        updatedBody.attributes = campaignAttributes;
        const newCampaign = new CampaignModel({
            ...updatedBody,
            pages: newPages.map(page => page._id),
        });
       
        try {
            let company = await updateCompanyUsage(req.body.companyId)   
            if(company){
                await newCampaign.save();
            }
        } catch (error) {
            throw new Error(error.message);
        }
        const company = await CompanyModel.findById(req.body.companyId);
        if(company){
            //adding campaign in default workspace
            let userId = company.users[0];
            let workspace = await WorkspaceModel.findOne({'attributes.type': 'default', 'users': userId });
           
            if(workspace){
                workspace.campaigns.push(newCampaign._id);
                await workspace.save();
            }
        }  

        const customActionsResponse = await saveCustomActions(newCampaign._id);
        let campaignData = await CampaignModel.findById(newCampaign._id).populate([{ path: 'pages'}]).lean();
            
        res.status(200).json({ message: "Campaign created successfully. ", data: campaignData, status: 200});

    } catch (error) {
        logger.error(error);
        res.status(500).json({ message: 'Internal server error', status: 500});
    }
};

exports.getById = async (req, res) => {
    try {
        const campaign = await CampaignModel.findById(req.params.id)
        .populate([
         {
            path: 'pages'
         },
         {
            path: 'company'
         }
        ])
        .select('-attributes.facebook -attributes.tiktok'); // Exclude specific attributes
        if(!campaign){
            return res.status(404).json({ message: 'Campaign not found.', status: 404});
        }
        res.status(200).json({data: campaign, status:200});
    }
    catch (error) {
        logger.error(error);
        res.status(500).json({message: 'Internal server error', status: 500});
    } 
};

exports.update = async (req, res) => {
    try {
        if(req.body === null || Object.keys(req.body).length === 0 ) {
            return res.status(400).send({ message: "Body can not be empty.", status: 400 });
        }
        const id = req.params.id;
        let bodyData = req.body;
        const data = await CampaignModel.findByIdAndUpdate(id, {$set: bodyData}, { new: true })
        if (!data) {
            res.status(404).send({
                message: 'Campaign not found.', status: 404
            });
        }else{
            res.send({ message: "Campaign updated successfully.", status: 200})
        }
    } catch (error) {
        logger.error(error);
        res.status(500).json({message: 'Internal server error', status: 500}); 
    }
};

exports.deleteCampaign = async (req,res) => {
    try {
        const id = req.params.id;
       
        const data = await CampaignModel.findById(id);
        if (!data) {
            res.status(404).send({
                message: 'Campaign not found.', status: 404
            });
        }else{
            try {
                let company = await decrementCompanyUsage(data?.company)
                if(company){
                    await CampaignModel.deleteOne({_id: id});
                    const workspace = await WorkspaceModel.findOneAndUpdate({ 'campaigns': id }, { $pull: { campaigns: id } }, { new: true });
                    //remove campaign from campaignMetadata
                    await CampaignMetaDataModel.deleteMany({ 'campaign': id });
                
                    res.send({ message: "Campaign deleted successfully.", status: 200})
                }
            } catch (error) {
                throw new Error(error.message);
            }
            res.send({ message: "Campaign deleted successfully.", status: 200})
        }
    } catch (error) {
        logger.error(error);
        res.status(500).json({message: 'Internal server error', status: 500}); 
    }
};

exports.publishCampaign = async (req, res) => {
    try {
        if(req.body === null || Object.keys(req.body).length === 0 ) {
            return res.status(400).send({ message: "Body can not be empty.", status: 400 });
        }
        const id = req.params.id;
        let bodyData = {
            url: req.body.url,
            status: 'published'
        };
        const data = await CampaignModel.findByIdAndUpdate(id, {$set: bodyData}, { new: true })
        if (!data) {
            res.status(404).send({
                message: 'Campaign not found.', status: 404
            });
        }else{
            res.send({ message: "Campaign published successfully.", status: 200})
        }
    } catch (error) {
        logger.error(error);
        res.status(500).json({message: 'Internal server error', status: 500}); 
    }
};

exports.deleteCampaignPage = async (req, res) => {
    try {
        const id = req.params.id;
       
        const data = await PageModel.findById(id);
        if (!data) {
            res.status(404).send({
                message: 'Page not found.', status: 404
            });
        }else{
            await PageModel.deleteOne({_id: id});
            const campaign = await CampaignModel.updateOne({pages: id }, { $pull: { pages: id } });
            const customActionsResponse = await saveCustomActions(campaign?._id)
            res.send({ message: "Campaign page deleted successfully.", status: 200})
        }
    } catch (error) {
        logger.error(error);
        res.status(500).json({message: 'Internal server error', status: 500}); 
    }
};

exports.addCampaignPage = async (req, res) => {
    try {

        if(req.body === null || Object.keys(req.body).length === 0 ) {
            return res.status(400).send({ message: "Body can not be empty.", status: 400 });
        }
      
        const campaignId = req.params.id;
        let pageData = req.body;

        const campaign = await CampaignModel.findById(campaignId).populate('pages');
    
        if (!campaign) {
          return res.status(402).send({ message: 'Campaign not found', status: 404 });
        }
        const pages = campaign.pages;
        const highestOrder = pages.length > 0 ? Math.max(...pages.map(page => page.order)) : 0;

        // Set the order for the new page
        let order = highestOrder + 1;

        const newPage = new PageModel({jsonData: pageData?.jsonData, order: order, name: pageData?.name , id:  pageData?.id});
        await newPage.save();
    
        // Add the new page reference to the campaign
        await CampaignModel.updateOne(
          { _id: campaignId },
          { $push: { pages: newPage._id } }
        );
        const customActionsResponse = await saveCustomActions(campaignId)
        res.send({ message: "Campaign page added successfully.", page: newPage, status: 200})
    } catch (error) {
        logger.error(error);
        res.status(500).json({message: 'Internal server error', status: 500}); 
    }
};

exports.getCampaignsByCompany = async (req, res) => {
    try {
        let id = req.params.id;
        const campaign = await CampaignModel.find({ company: id})
        .populate([
         {
            path: 'pages'
         },
         {
            path: 'company'
         }
        ])
        .select('-attributes.facebook -attributes.tiktok'); // Exclude specific attributes

        if(!campaign){
            return res.status(404).json({ message: 'Campaign not found.', status: 404});
        }
        res.status(200).json({data: campaign, status:200});
    }
    catch (error) {
        logger.error(error);
        res.status(500).json({message: 'Internal server error', status: 500});
    } 
};

exports.getPublishedCampaign = async (req, res) => {
    try {
        let id = req.params.id;
        const campaign = await CampaignModel.findById(id)
        .populate([
         {
            path: 'pages'
         },
         {
            path: 'company'
         }
        ])
        .select('-attributes.facebook -attributes.tiktok'); // Exclude specific attributes

        if(!campaign || campaign?.status === 'draft'){
            return res.status(404).json({ message: 'Campaign not found.', status: 404});
        }
        res.status(200).json({data: campaign, status:200});
    }
    catch (error) {
        logger.error(error);
        res.status(500).json({message: 'Internal server error', status: 500});
    } 
};

exports.getAllCampaignPages = async (req, res) => {
    try {
        const campaign = await CampaignModel.findById(req.params.id)
        .populate([
         {
            path: 'pages',
            select: '_id name order id' 
         }
        ])
        .select('-attributes.facebook -attributes.tiktok'); // Exclude specific attributes

        if(!campaign){
            return res.status(404).json({ message: 'Campaign not found.', status: 404});
        }

        // Extract and send only the required fields from pages
        const pagesData = campaign.pages.map(page => ({
            id: page.id,
            name: page.name,
            order: page.order
        }));

        res.status(200).json({pages: pagesData, status:200});
    }
    catch (error) {
        logger.error(error);
        res.status(500).json({message: 'Internal server error', status: 500});
    } 
};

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

exports.addCampaignToFavorite = async (req, res) => {
    try {
        if(req.body === null || Object.keys(req.body).length === 0 ) {
            return res.status(400).send({ message: "Body can not be empty.", status: 400 });
        }

        const id = req.params.id;

        if (typeof req.body.isFav !== 'boolean') {
            return res.status(400).json({ message: 'Incompatible data type.', status: 400 });
        }
        const isFav = req.body.isFav;

        const data = await CampaignModel.findByIdAndUpdate(id, {'attributes.isFav': isFav}, { new: true })
        if (!data) {
            res.status(404).send({
                message: 'Campaign not found.', status: 404
            });
        }else{
            res.send({ message: "Campaign updated successfully.", status: 200})
        }
    } catch (error) {
        logger.error(error);
        res.status(500).json({message: 'Internal server error', status: 500}); 
    }
};

//add and update user integrations credentials
exports.updateUserIntegrationCreds = async (req, res) => {
    try {
        if (req.body === null || Object.keys(req.body).length === 0) {
            return res.status(400).send({ message: "Body cannot be empty.", status: 400 });
        }

        const id = req.params.id;
        let bodyData = req.body;

        // Dynamically set the updateField
        let updateField, secondUpdateField;
        switch (bodyData.name) {
            case 'tiktok':
                updateField = 'attributes.tiktok';
                secondUpdateField = 'attributes.isTiktokIntegrated';
                break;
            case 'facebook':
                updateField = 'attributes.facebook';
                secondUpdateField = 'attributes.isFacebookIntegrated';
                break;
            default:
                return res.status(400).send({ message: 'Unknown integration name.', status: 400 });
        }

        const data = await CampaignModel.findByIdAndUpdate(
            id,
            {
                $set: 
                { 
                    [updateField]: bodyData,
                    [secondUpdateField]: true
                }
            },
            { new: true, upsert: false }  // `upsert: false` prevents creating new documents if `id` doesn't exist
        );

        if (!data) {
            return res.status(404).send({ message: 'Campaign not found.', status: 404 });
        } else {
            return res.send({ message: "Campaign integration creds updated successfully.", status: 200 });
        }
    } catch (error) {
        logger.error(error);
        return res.status(500).json({ message: 'Internal server error', status: 500 });
    }
};

exports.getCampaignPixelIds = async (req, res) => {
    try {
        let tiktokData = null;
        const id = req.params.id;
        const campaignData = await CampaignModel.findById(id);

        if(campaignData?.attributes?.isTiktokIntegrated){
            tiktokPixelId = campaignData.attributes.tiktok?.pixelId
        }
        if(campaignData?.attributes?.isFacebookIntegrated)
            return res.status(200).json({ pixelId: campaignData.attributes.facebook?.integrationData?.pixelId, status: 200 });
        else
            return res.status(404).json({ pixelId: null, message: "No facebook integration exists", status: 404 });
    } catch (error) {
        logger.error(error);
        return res.status(500).json({ message: 'Internal server error', status: 500 });
    }
};

exports.getCampaignFacebookData = async (req, res) => {
    try {
        const id = req.params.id;
        const campaignData = await CampaignModel.findById(id);

        if(campaignData?.attributes?.isFacebookIntegrated)
            return res.status(200).json({ data: campaignData.attributes.facebook?.integrationData, status: 200 });
        else
            return res.status(404).json({ pixelId: null, message: "No facebook integration exists", status: 404 });
    } catch (error) {
        logger.error(error);
        return res.status(500).json({ message: 'Internal server error', status: 500 });
    }
};
