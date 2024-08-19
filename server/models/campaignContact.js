const mongoose = require('mongoose');


const CampaignContactSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: { 
        type: String,
        required: true,
        unique: true
    },
    phone: {
        type: String,
        required: true
    },
    columnId:{type:String, default: "new", required:true},
    status: { type: String, default: 'New', required: true },
    campaign: { type: mongoose.Schema.Types.ObjectId, ref: 'campaigns' },
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'companies'}
},{
    timestamps: true
});

module.exports = mongoose.model('campaignContacts', CampaignContactSchema);
