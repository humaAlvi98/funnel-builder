const CampaignContact = require('../models/campaignContact');
const logger = require('../config/logger');
const Campaign = require('../models/campaign');
const mongoose = require('mongoose');
const CampaignUserResponse = require('../models/campaignUserResponse');

exports.create = async (req, res) => {
    const data = req.body;
    const anonymousId = req.body.anonymousId;

    if (req.body === null || Object.keys(req.body).length === 0 ){
        return res.status(400).send({ message: "Body can not be empty.", status: 400 });
    }
    else
    {
        try {
         
            //check if contact with same email already exists or not, if Yes then update contact
            let updatedContact = {};
            const campaign = await Campaign.findOne({ _id: data.campaign});
            const foundContact = await CampaignContact.findOne({ email: data.email, campaign: data.campaign, company: data.company });
            if(foundContact){   
                updatedContact = await CampaignContact.findByIdAndUpdate(foundContact._id, {$set: data}, { new: true });
                await updateStatus(campaign, "New", foundContact.status);
            }
            else{
                updatedContact = await CampaignContact.create(data);
                await updateStatus(campaign, "New")
                //need to add new contact to campaign user response
                if(anonymousId){
                    const userResponse = await CampaignUserResponse.findOneAndUpdate({ anonymousId: anonymousId, campaign: data.campaign }, { campaignContact: updatedContact._id }, { new: true });
            
                    if(!userResponse){
                        let campaignUserResponse = new CampaignUserResponse({
                            campaign: data.campaign,
                            company: data.company,
                            anonymousId,
                            campaignContact: updatedContact._id,
                            userResponsePages: [] // Initialize the array
                        });
                        await campaignUserResponse.save();
                    }
                }
            }
            
            res.send({
                message: "Contact is saved successfully.",
                data: updatedContact, 
                status: 200
            });
        } catch (error) {
            logger.error(error)
            res.status(500).json({ message: 'Internal server error', status: 500 });
        }
    }

};

exports.findOne = async (req, res) => {
    try {
        const id = req.params.id;
        if(mongoose.Types.ObjectId.isValid(id)) {
            const data = await CampaignContact.findOne({ _id: id } );
            if(data==null)
                res.status(404).send({ message: "Contact not found." , status: 404});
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

exports.update = async (req, res) => {
    try {
        if(req.body === null || Object.keys(req.body).length === 0 ) {
            return res.status(400).send({ message: "Body can not be empty.", status: 400 });
        }
        const id = req.params.id;
        let bodyData = req.body;
        let currentData =  await CampaignContact.findById(id);
        const data = await CampaignContact.findByIdAndUpdate(id, {$set: bodyData}, { new: true })
        if (!data) {
            res.status(404).send({
                message: 'Contact not found.', status: 404
            });
        }else{
            const campaign = await Campaign.findOne({ _id: data.campaign});
            await updateStatus(campaign, bodyData.status, currentData.status);
            res.send({ message: "Contact updated successfully.", status: 200})
        }
    } catch (error) {
        logger.error(error);
        res.status(500).json({message: 'Internal server error', status: 500}); 
    }
};

exports.delete = async (req,res) => {
    try {
        const id = req.params.id;
       
        const data = await CampaignContact.findById(id);
        if (!data) {
            res.status(404).send({
                message: 'Contact not found.', status: 404
            });
        }else{
            const campaign = await Campaign.findOne({ _id: data.campaign});
            await decrementStatus(campaign, data.status);
            await CampaignContact.deleteOne({_id: id});
            res.send({ message: "Contact deleted successfully.", status: 200})
        }
    } catch (error) {
        logger.error(error);
        res.status(500).json({message: 'Internal server error', status: 500}); 
    }
};

exports.findAll = async (req, res) => {
    try {
        const id = req.params.id;
        const data = await CampaignContact.find({   campaign: id });
        res.status(200).json({ data, status: 200 });
    } catch (error) {
        logger.error(error)
        res.status(500).json({ message: 'Internal server error', status: 500 });
    }
};

async function updateStatus( campaign, newStatus, oldStatus) {
    try {
        const analytics = campaign.attributes.analytics;
        // If the contact is new, increment the contacts count
        if (!oldStatus) {
          analytics.contacts += 1;
        }
      
        // Find and update the count for the new status
        const newStatusObj = analytics.status.find(s => s.name === newStatus);
        if (newStatusObj) {
          newStatusObj.count += 1;
        }
      
        // If there was an old status, decrement its count
        if (oldStatus) {
          const oldStatusObj = analytics.status.find(s => s.name === oldStatus);
          if (oldStatusObj) {
            oldStatusObj.count -= 1;
            if(oldStatusObj.count < 0)
                oldStatusObj.count = 0;
          }
        }
      
        // Calculate the conversion rate (e.g., Accepted / Total Contacts)
        const acceptedStatus = analytics.status.find(s => s.name === 'Accepted');
        if (acceptedStatus) {
          analytics.conversion = (acceptedStatus.count / analytics.contacts) * 100;
        }
        
        // Update the campaign with the new analytics
        await Campaign.findByIdAndUpdate(campaign._id, { $set: { "attributes.analytics": analytics } }, { new: true });
    } catch (error) {
        throw new Error(error);
    }
   
}

async function decrementStatus( campaign, status) {
    try {
        const analytics = campaign.attributes.analytics;
        analytics.contacts -= 1;
            
        if(analytics.contacts.count < 0)
            analytics.contacts.count = 0;

        // Find and update the count for the status
        const statusObj = analytics.status.find(s => s.name === status);
        if (statusObj) {
          statusObj.count -= 1;
          if(statusObj.count < 0)
            statusObj.count = 0;
        }
      
        // Calculate the conversion rate (e.g., Accepted / Total Contacts)
        const acceptedStatus = analytics.status.find(s => s.name === 'Accepted');
        if (acceptedStatus) {
          analytics.conversion = (acceptedStatus.count / analytics.contacts) * 100;
        }
        
        // Update the campaign with the new analytics
        await Campaign.findByIdAndUpdate(campaign._id, { $set: { "attributes.analytics": analytics } }, { new: true });
    } catch (error) {
        throw new Error(error);
    }
   
}