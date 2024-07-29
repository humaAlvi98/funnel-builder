const CampaignModel = require('../models/campaign');

exports.getAll = async (req, res) => {
    try {
        const campaigns = await CampaignModel.find()
        .populate([
            {
               path: 'pages'
            },
            {
               path: 'company',
            },
            {
               path: 'templates',
            }
          ])
        .lean();
        res.status(200).json({data: campaigns, status:200});
    } catch(error) {
        res.status(500).json({message: error.message, status: 500});
    }
};

//use template api
exports.createCampaign = async (req, res) => {
    try {
        //template Id in request body. Duplicate template pages, add new campaign by giving template id, new pages
        
    } catch (error) {
        
    }
};

