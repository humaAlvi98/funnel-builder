const mongoose = require('mongoose');

const CampaignMetaDataSchema = new mongoose.Schema({
    customActions: { type: Array },
    campaign: { type: mongoose.Schema.Types.ObjectId, ref: 'campaigns' }
});

module.exports = mongoose.model('campaignMetaData', CampaignMetaDataSchema);
