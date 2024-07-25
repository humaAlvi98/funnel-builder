const mongoose = require('mongoose');

const CampaignSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    status: { 
        type: String,
        enum: ['draft', 'published'],
        default: 'draft'
    },
    settings: {
        type: Object
    },
    url: { type: String },
    pages: [{ type: mongoose.Schema.Types.ObjectId, ref: 'pages' }],
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'companies' },
    templates: { type: mongoose.Schema.Types.ObjectId, ref: 'templates'}
});

module.exports = mongoose.model('campaigns', CampaignSchema);
