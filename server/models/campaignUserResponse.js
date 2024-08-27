const mongoose = require('mongoose');

const campaignUserResponseSchema = new mongoose.Schema({
    campaign: { type: mongoose.Types.ObjectId, ref: 'campaigns'},
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'companies' },
    anonymousId: { type: String },
    userResponsePages: [{ type: mongoose.Schema.Types.ObjectId, ref: 'userResponsePages' }],
    campaignContact: { type: mongoose.Schema.Types.Object, ref: 'campaignContacts' },
    createdAt: { type: Date, default: Date.now() }
});

module.exports = mongoose.model('campaignUserResponses', campaignUserResponseSchema);
