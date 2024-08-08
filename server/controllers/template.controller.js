const TemplateModel = require('../models/template');
const logger = require('../config/logger');

exports.getAll = async (req, res) => {
    try {
        const templates = await TemplateModel.find()
        .populate([
            {
               path: 'pages'
            }
          ])
        .lean();
        res.status(200).json({data: templates, status:200});
    } catch(error) {
        logger.error(error);
        res.status(500).json({message: error.message, status: 500});
    }
};

exports.getById = async (req, res) => {
    try {
        const id = req.params.id;
        const template = await TemplateModel.findById(id)
        .populate([
            {
               path: 'pages'
            }
          ])
        .lean();
        if(!template){
            return res.status(404).send({ message: 'Template not found', status: 404 });
        }
        res.status(200).json({data: template, status:200}); 
    } catch (error) {
        logger.error(error);
        res.status(500).json({message: 'Internal server error.', status: 500});
    };
        
}

exports.getTemplateByUserInterest = async (req, res) => {
    try {
        const userInterest = req.query.interest;
        //if applicable then use regex
        // const regex = new RegExp(userInterest, 'i');
        // const template = await TemplateModel.findOne({category: regex })

        //also include blank template
        const template = await TemplateModel.findOne({ category: { $eq: userInterest } })
        .populate([
            {
               path: 'pages'
            }
          ])
        .lean();
        const blankTemplate = await TemplateModel.findOne({ name: "Blank" , category: "none" });
        if(!template){
            return res.status(404).send({ message: 'User requested templates not found.', blankTemplate: blankTemplate, status: 404 });
        }
        res.status(200).json({data: template, blankTemplate: blankTemplate, status:200}); 
    } catch (error) {
        logger.error(error);
        res.status(500).json({message: 'Internal server error.', status: 500});
    };
}

exports.getTemplateCategories = async (req, res) => {
    try {
        const id = req.params.id;
        const templates = await TemplateModel.find({});
        if(templates.length !==0){
            const categories = templates.map(template => template.category);
            return res.status(200).json({categories: categories, status:200});
        }
        res.status(200).json({categories: [], status:200}); 
    } catch (error) {
        logger.error(error);
        res.status(500).json({message: 'Internal server error.', status: 500});
    }; 
}
