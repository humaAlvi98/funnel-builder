const logger = require('../config/logger');
const Company = require('../models/company');

exports.updateEmailNotification = async (req, res) => {
    try {
        if(req.body === null || Object.keys(req.body).length === 0 ) {
            return res.status(400).send({ message: "Body can not be empty.", status: 400 });
        }

        const id = req.params.id;
        let bodyData = req.body.leadEmailNotify;

        const data = await Company.findByIdAndUpdate(
            id, 
            { 
                $set: { 'attributes.leadEmailNotify': bodyData } 
            }, 
            { new: true, upsert: false } // `upsert: false` prevents creating new documents if `id` doesn't exist
        );

        if (!data) {
            res.status(404).send({
                message: 'Company not found.', status: 404
            });
        } else {
            res.send({ message: "Company email notification updated successfully.", status: 200});
        }
    } catch (error) {
        logger.error(error);
        res.status(500).json({ message: 'Internal server error', status: 500 });
    }
};

exports.updateUserIntegrationCreds = async (req, res) => {
    try {
        if (req.body === null || Object.keys(req.body).length === 0) {
            return res.status(400).send({ message: "Body cannot be empty.", status: 400 });
        }

        const id = req.params.id;
        let bodyData = req.body;

        // Dynamically set the updateField
        let updateField;
        switch (bodyData.name) {
            case 'tiktok':
                updateField = 'attributes.tiktok';
                break;
            case 'facebook':
                updateField = 'attributes.facebook';
                break;
            default:
                return res.status(400).send({ message: 'Unknown integration name.', status: 400 });
        }

        const data = await Company.findByIdAndUpdate(
            id,
            {
                $set: { [updateField]: bodyData }
            },
            { new: true, upsert: false }  // `upsert: false` prevents creating new documents if `id` doesn't exist
        );

        if (!data) {
            return res.status(404).send({ message: 'Company not found.', status: 404 });
        } else {
            return res.send({ message: "Company integration creds updated successfully.", status: 200 });
        }
    } catch (error) {
        logger.error(error);
        return res.status(500).json({ message: 'Internal server error', status: 500 });
    }
};

