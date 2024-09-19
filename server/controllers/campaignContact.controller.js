const CampaignContact = require('../models/campaignContact');
const logger = require('../config/logger');
const Campaign = require('../models/campaign');
const mongoose = require('mongoose');
const CampaignUserResponse = require('../models/campaignUserResponse');
const { sendEmail } = require('../utils/helpers/sendEmail');
const globals = require('../../global');
const path = require('path');
const Company = require('../models/company');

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
            const userCompany = await Company.findById(campaign?.company);
            if(userCompany && userCompany?.attributes?.leadEmailNotify === true)
                await sendLeadEmail(updatedContact, campaign)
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

async function sendLeadEmail(campaignContact, campaign){
    try {

        const campaignUserResponse = await CampaignUserResponse.find({ campaignContact: campaignContact?._id });
        const userEmails = await getUserEmailsFromCampaign(campaign?._id);
        const bodyData = getEmailBody(campaignContact, campaignUserResponse, campaign);
        const emailOptions = {
            receiverEmail: userEmails.length > 0 ? userEmails[0] : null,
            subject: 'New Lead ✨',
            htmlBody: bodyData
        }
        const emailRes = await sendEmail(emailOptions);
    } catch (error) {
        logger.error(error);
    }
    return;
}
function getEmailBody(campaignContact, campaignUserResponse, campaign) {
    let questionsAndAnswers = [];

    if(campaignUserResponse.length > 0) {
        campaignUserResponse[0].userResponsePages?.forEach((response, index) => {
            questionsAndAnswers.push({ question: response.question, answer: response.answer}); 
        });
    }
    
    let dynamicContent = '';
    
    questionsAndAnswers.forEach(item => {
        dynamicContent += `
            <p style="font-size: 16px; line-height: 1.6; color: #888888;">
                <span style="font-size: 16px; font-weight: normal;">${item.question}</span><br>
                <span style="font-size: 16px;">${item.answer}</span>
            </p>
        `;
    });
    
    const publicDir = path.join(__dirname, '..', '..', 'public',);
    
    const filePath = path.join(publicDir, 'appLogo.jpg');
    const imageUrl = 'https://i.imgur.com/CauPncT.png'
    const perspectiveUrl = globals.FIRST_FRONTEND_URL + '/settings';
    const emailBody = 
    `<div style="font-family: Arial, sans-serif; color: #333333; line-height: 1.6; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #dddddd; border-radius: 10px;">
        <div style="text-align: center; margin-bottom: 30px;">
            <img src="${imageUrl}" alt="Logo" style="max-width: 50px; margin-bottom: 20px;" />
        </div>            
        <div style="text-align: center; margin-bottom: 40px;">
            <h1 style="color: #333333; font-size: 28px; margin-bottom: 10px;">New Lead! ✨</h1>
            <a href="${perspectiveUrl}" style="display: inline-block; margin-bottom: 20px; text-decoration: none; color: #007bff; font-size: 16px;">View contact in Funelia</a>
        </div>
    
        <p style="font-size: 16px; line-height: 1.6;">
            <span style="color: #888888;">Funnel</span><br>
            ${campaign.name}
        </p>
    
        <p style="font-size: 16px; line-height: 1.6;">
            <span style="color: #888888;">Your e-mail address</span><br>
            <a href="mailto:${campaignContact?.email}" style="color: #007bff; text-decoration: none;">${campaignContact?.email}</a>
        </p>
    
        <p style="font-size: 16px; line-height: 1.6;">
            <span style="color: #888888;">Your phone number</span><br>
            <a href="tel:+${campaignContact?.phone}" style="color: #007bff; text-decoration: none;">
                ${campaignContact?.phone}
            </a>
        </p>
    
        <p style="font-size: 16px; line-height: 1.6;">
            <span style="color: #888888;">Your name</span><br>
            ${campaignContact?.name}
        </p>
    
        ${dynamicContent}
    
        <div style="text-align: center; margin-top: 40px;">
            <a href="${globals.FIRST_FRONTEND_URL}" style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-size: 16px;">View More</a>
        </div>
    
        <p style="margin-top: 40px; text-align: center; font-size: 14px; color: #999;">
            Yours securely,<br>
            Funelia Team
        </p>
    </div>`;

    
    return emailBody;
}

async function getUserEmailsFromCampaign(campaignId) {
    try {
        const campaign = await Campaign.findById(campaignId)
            .populate({
                path: 'company',   // Populate the company field in the Campaign
                populate: {
                    path: 'users',   // Within the populated company, populate the users field
                    select: 'email'  // Only select the email field from the users
                }
            })
            .exec();
  
        if (campaign && campaign.company && campaign.company.users) {
            const userEmails = campaign.company.users.map(user => user.email); // Extract emails from users
            return userEmails;
        } else {
            return [];  // Return empty array if no users found
        }
    } catch (error) {
        logger.error('Error fetching user emails:', error);
        return [];
    }
}
