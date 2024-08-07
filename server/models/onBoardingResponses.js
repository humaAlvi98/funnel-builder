const mongoose = require('mongoose');

const onBoardingResponsesSchema = new mongoose.Schema({
    joiningReason: { // user joining reason (is he starting out or moving from another tool)
        type: String
    },
    contactOrigin: { // from where the user heard about the service
        type: String
    },
    isMigrating: { // Indicates if the user is migrating from another tool
        type: Boolean,
        default: 'false'
    },
    migrationSource: { //field for user previous tool
        type: String
    },
    industry: {
        type: String
    },
    companySize: {
        type: String
    },
    optedWeeklyTraining: {
        type: Boolean
    },
    goal: {
        type: String
    },
    createdAt: {
        type: Date,
        default: Date.now()
    },
    updatedAt: {
        type: Date,
        default: Date.now()
    },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'users' },
});

module.exports = mongoose.model('onBoardingResponses', onBoardingResponsesSchema);
