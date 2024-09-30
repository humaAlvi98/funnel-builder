const CampaignMetaDataModel = require('../models/campaignMetaData');
const CampaignModel = require('../models/campaign');
const logger = require('../config/logger');
const fbEvents = require('../utils/helpers/metaPixelEventsList');

exports.saveCustomActions = async (req, res) => {
    try {
        if (req.body === null || Object.keys(req.body).length === 0) {
            return res.status(400).send({ message: "Body cannot be empty.", status: 400 });
        }

        const id = req.params.id;
        const bodyData = req.body.customActions;

        const campaignExist = await CampaignModel.findOne({ _id: id });
        if (!campaignExist) {
            return res.status(404).send({ message: 'Campaign not found', status: 404 });
        }

        const campaignMetaExist = await CampaignMetaDataModel.findOne({ campaign: id });

        if (campaignMetaExist) {
            await CampaignMetaDataModel.findOneAndUpdate(
                { campaign: id },
                { customActions: bodyData },
                { new: true }
            );
            return res.status(200).json({ message: 'Custom actions updated successfully', status: 200 });
        } else {
            await CampaignMetaDataModel.create({ campaign: id, customActions: bodyData });
            return res.status(200).json({ message: 'Custom actions saved successfully', status: 200 });
        }

    } catch (err) {
        logger.error(err);
        return res.status(500).json({ message: 'Internal server error', status: 500 });
    }
};

//To retrieve both fb events and user custom events
exports.getAllEventsData = async (req, res) => {
    try {
        const id = req.params.id;
        const campaignMeta = await CampaignMetaDataModel.findOne({ campaign: id });
        if (!campaignMeta) {
            return res.status(404).send({ message: 'Campaign not found', status: 404 });
        }
        return res.status(200).json({
            fbEvents: fbEvents,
            userCustomEvents: campaignMeta.customActions
        });
    } catch (error){
        logger.error(error);
        res.status(500).json({ message: 'Internal server error', status: 500 });
    }
};