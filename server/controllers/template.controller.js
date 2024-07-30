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
    };
        
}

