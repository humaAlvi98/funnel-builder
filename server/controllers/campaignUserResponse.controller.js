const PagesModel = require("../models/page");
const logger = require("../config/logger");
const CampaignContact = require("../models/campaignContact");
const CampaignUserResponse = require("../models/campaignUserResponse");
const UserResponsePage = require("../models/userResponsePage");

exports.addUserCampaignResponse = async (req, res) => {
    try {
        const { pageId, campaign, company, jsonData, anonymousId } = req.body;
        
        // Find the page by ID
        const page = await PagesModel.findOne({ id: pageId });
        if (!page) {
            return res.status(404).send({ message: "Page not found", status: 404 });
        }

        // Create a new UserResponsePage
        const userResponsePage = await UserResponsePage.create({ 
            id: page.id,
            name: page.name, 
            jsonData: jsonData, 
            order: page.order,
            url: page.url
        });

        // Find or create the CampaignUserResponse
        let campaignUserResponse = await CampaignUserResponse.findOne({
            campaign,
            company,
            anonymousId
        });

        if (!campaignUserResponse) {
            campaignUserResponse = new CampaignUserResponse({
                campaign,
                company,
                anonymousId,
                userResponsePages: [] // Initialize the array
            });
        }

        // Add the UserResponsePage to the userResponsePages array
        campaignUserResponse.userResponsePages.push(userResponsePage._id);

        // Save the CampaignUserResponse document
        await campaignUserResponse.save();

        return res.status(200).send({ message: "Response added successfully", status: 200 });
    } catch (error) {
        logger.error(error);
        return res.status(500).send({ message: "Internal server error", status: 500 });
    }
};

exports.getAllCampaignUserResponses = async (req, res) => {
    try {  
        const campaignId = req.params.id;
        const campaignUserResponses = await CampaignUserResponse.find({ campaign: campaignId })
            .populate('campaignContact') // Populate campaignContact field
            .populate('userResponsePages'); // Populate userResponsePages field

        // Fetch all campaign contacts for the given campaign
        const campaignContacts = await CampaignContact.find({ campaign: campaignId });

        // Map the user responses with their corresponding campaign contacts
        const mappedResponses = campaignUserResponses.map(userResponse => {
     
            const campaignContact = campaignContacts.find(contact => 
                contact._id.toString() === userResponse.campaignContact._id.toString()
            );
            return {
                ...userResponse._doc,
                campaignContact: userResponse.campaignContact._doc
            };
        });

        // Send the mapped responses as the result
        res.status(200).send({data: mappedResponses, status: 200});
        
    } catch (error) {
        logger.error(error);
        return res.status(500).send({ message: "Internal server error", status: 500 });
    }
};

exports.deleteCampaignUserResponse = async (req, res) => {
    try {
        //if user response is deleted then delete user response pages and his campaign contact as well
        const userResponseId = req.params.id;
     
        const campaignUserResponse = await CampaignUserResponse.findOneAndDelete({ _id: userResponseId });
        if(!campaignUserResponse) {
            return res.status(404).send({ message: "Campaign User Response not found", status: 404 });
        }
        
        // Delete all user response pages associated with this campaign user response
        const deletedResult = await UserResponsePage.deleteMany({ _id: { $in: campaignUserResponse.userResponsePages } });
        console.log(deletedResult)

        // Delete the campaign contact associated with this campaign user response
        if(campaignUserResponse.campaignContact) {
            await CampaignContact.deleteOne({ _id: campaignUserResponse?.campaignContact });
        }
        res.status(200).send({ message: "User response deleted successfully", status: 200 });
    }catch(error) {
        logger.error(error);
        res.status(500).send({ message: "Internal server error", status: 500 });
    }
};