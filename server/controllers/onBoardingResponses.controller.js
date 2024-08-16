const onBoardingResponsesModel = require("../models/onBoardingResponses");
const logger = require("../config/logger");
const mongoose = require("mongoose");
const User = require("../models/user");

exports.create = async (req, res) => {
    const data = req.body;

    if (req.body === null || Object.keys(req.body).length === 0 ){
        return res.status(400).send({ message: "Body can not be empty.", status: 400 });
    }
    else
    {   
        const user = await User.findOneAndUpdate({ _id: data.user }, {hasAccess: true}, { new: true });
        const newResponse = new onBoardingResponsesModel(data);
        await newResponse.save().then(data => {
                res.send({
                    message: "User onboarding response saved successfully.",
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
            const data = await onBoardingResponsesModel.findOne({ user: id } );
            if(data==null)
                res.status(404).send({ message: "User onboarding response not found." , status: 404});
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