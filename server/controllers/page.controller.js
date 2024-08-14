const PagesModel = require("../models/page");
const logger = require("../config/logger");
const mongoose = require("mongoose");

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
    try {
        if(req.body === null || Object.keys(req.body).length === 0 ) {
            return res.status(400).send({ message: "Body can not be empty.", status: 400 });
        }
        const id = req.params.id;
        let bodyData = req.body;
        const data = await PagesModel.findOne({ id: id });
        
        if (!data) {
            res.status(404).send({
                message: 'Page not found.', status: 404
            });
        }else{
            console.log(data._id, bodyData)
            await PagesModel.updateOne({_id: data._id }, bodyData);
            res.send({ message: "Page updated successfully.", status: 200})
        }
    } catch (error) {
        logger.error(error);
        res.status(500).json({message: 'Internal server error', status: 500}); 
    }
};
