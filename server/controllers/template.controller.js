const TemplateModel = require('../models/template');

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
        res.status(500).json({message: error.message, status: 500});
    }
};

