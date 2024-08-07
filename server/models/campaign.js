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
    attributes: { type: Object },
    coverImage: { type: String },
    description: { type: String },
    // createdAt: { type: Timestamp },
    // updatedAt: { type: Timestamp },
    /*
    isFav: false,
    analytics: { 
        conversion: 0.333, 
        contacts: 1,
        status: [
            {
                "count": 1,
                "name": "New",
                "color": "green"
            },
            {
                "count": 0,
                "name": "Reviewed",
                "color": "blue"
            },
            {
                "count": 0,
                "name": "Interviewed",
                "color": "purple"
            },
            {
                "count": 0,
                "name": "Offer Sent",
                "color": "orange"
            },
            {
                "count": 0,
                "name": "Rejected",
                "color": "red"
            },

            {
                "count": 0,
                "name": "Accepted",
                "color": "gray"
            }
        ]
    }
    */
    pages: [{ type: mongoose.Schema.Types.ObjectId, ref: 'pages' }],
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'companies' },
    templates: { type: mongoose.Schema.Types.ObjectId, ref: 'templates'}
},{
    timestamps: true
});

module.exports = mongoose.model('campaigns', CampaignSchema);
