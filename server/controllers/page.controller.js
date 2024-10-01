const PagesModel = require("../models/page");
const logger = require("../config/logger");
const mongoose = require("mongoose");
const CampaignModel = require("../models/campaign");
import nanoid from 'nanoid-esm';  // Use dynamic import
const { saveCustomActions } = require('../utils/helpers/customActions');

exports.create = async (req, res) => {
    const data = req.body;

    if (req.body === null || Object.keys(req.body).length === 0 ){
        return res.status(400).send({ message: "Body can not be empty.", status: 400 });
    }
    else
    {

        const newPage = new PagesModel({ jsonData: data });
        await newPage.save().then(data => {
                res.send({
                    message: "Page is created successfully.",
                    data: data, 
                    status: 200
                });
        }).catch(err => {
            logger.error(err)
            res.status(500).json({ message: 'Internal server error', status: 500 });
        });
    }

};

exports.findOne = async (req, res) => {
    try {
        const id = req.params.id;
        if(mongoose.Types.ObjectId.isValid(id)) {
            const data = await PagesModel.findOne({ _id: id } );
            if(data==null)
                res.status(404).send({ message: "Page not found." , status: 404});
            else
                res.status(200).json({ data, status: 200 });
        }
        else{
            res.status(400).send({ message: "Please provide correct id." , status: 400});
        }
    } catch (error) {
        logger.error(error)
        res.status(500).json({ message: 'Internal server error', status: 500 });
    }
};

exports.updatePage = async (req, res) => {
    if(req.body === null || Object.keys(req.body).length === 0 ) {
        return res.status(400).send({ message: "Body can not be empty.", status: 400 });
    }
    const campaignId = req.params.campaignId;
    const id = req.params.id; // This is the param representing the page's id, not the _id
    let bodyData = req.body;
    
    try {
        const campaign = await CampaignModel.findById(campaignId);
    
        if (!campaign) {
        return res.status(404).send({ message: 'Campaign not found', status: 404 });
        }
    
        const pageIds = campaign.pages; // Assuming `pages` is an array of ObjectId references
    
        // Fetch all pages that are referenced by these IDs
        const pages = await PagesModel.find({ _id: { $in: pageIds } });
    
        // Find the page whose `id` matches the `req.params.id`
        const pageToUpdate = pages.find(page => page.id === id); // `id` is not `_id`, it's a custom field
    
        if (!pageToUpdate) {
        return res.status(404).send({ message: 'Page not found', status: 404 });
        }
    
        //Update the found page in PagesModel
        const updatedPage = await PagesModel.findByIdAndUpdate(
        pageToUpdate._id, // Update using the MongoDB `_id`
        { $set: bodyData },
        { new: true }
        );
        
        if (updatedPage) {
            const customActionsResponse = await saveCustomActions(campaignId)
            return res.status(200).send({ message: 'Page updated successfully', status: 200 });
        } else {
            return res.status(500).send({ message: 'Error updating the page', status: 500 });
        }
    } catch (error) {
        logger.error(error);
        return res.status(500).send({ message: 'Internal server error', status: 500 });
    }        
};

exports.getCampaignPageByUserDefinedId = async (req, res) => {
    const campaignId = req.params.campaignId;
    const id = req.params.id; // This is the param representing the page's id, not the _id
    const anonymousId = req.query.anonymousId;
    let { userId, isAddVisitor } = await getUserAnonymousId(anonymousId);
    
    try {
        const campaign = await CampaignModel.findById(campaignId);
    
        if (!campaign || campaign?.status === 'draft' ) {
            return res.status(404).send({ message: 'Campaign not found', status: 404 });
        }
    
        const pageIds = campaign.pages; // Assuming `pages` is an array of ObjectId references
    
        // Fetch all pages that are referenced by these IDs
        const pages = await PagesModel.find({ _id: { $in: pageIds } });
    
        // Find the page whose `id` matches the `req.params.id`
        const pageToUpdate = pages.find(page => page.id === id); // `id` is not `_id`, it's a custom field
    
        if (!pageToUpdate) {
            return res.status(404).send({ message: 'Page not found', status: 404 });
        }

        if (isAddVisitor) {
            const currentMonth = new Date().toISOString().slice(0, 7); // Format as 'YYYY-MM'
            if (campaign.attributes) {
                // Initialize monthly visitors object if not present
                if (typeof campaign.attributes.visitorsPerMonth === 'undefined') {
                    campaign.attributes.visitorsPerMonth = {};
                }
                
                // Increment visitor count for the current month
                campaign.attributes.visitorsPerMonth[currentMonth] = 
                    (campaign.attributes.visitorsPerMonth[currentMonth] || 0) + 1;
                
                await CampaignModel.updateOne(
                    { _id: campaign._id },
                    { 
                        $set: { 'attributes.visitorsPerMonth': campaign.attributes.visitorsPerMonth }
                    }
                );
            } else {
                // Initialize attributes and set the first month's visitor count
                await CampaignModel.updateOne(
                    { _id: campaign._id },
                    { 
                        $set: { 'attributes.visitorsPerMonth': { [currentMonth]: 1 } }
                    }
                );
            }
        }
        
        return res.status(200).send({ page: pageToUpdate, anonymousId: userId, status: 200 });
        
    } catch (error) {
        logger.error(error);
        return res.status(500).send({ message: 'Internal server error', status: 500 });
    }        
};



async function getUserAnonymousId(userId){
    try {
        if(userId && userId !== 'null' && userId !== null)
            return { userId: userId, isAddVisitor: false };
        else{
            const id = nanoid(10);
            // prefix = prefix ? `${prefix}_` : "";
            return {'userId': `id_${id}`, isAddVisitor: true };
        }
    } catch (error) {
        logger.error(error);
        return null;
    }
}
