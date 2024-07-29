const mongoose = require('mongoose');

const SubscriptionSchema = new mongoose.Schema({
    status: {
        type: String,
        enum: ['inactive', 'active'],
        default: 'inactive'
    },
    startedAt: { type: Date },
    endedAt: { type: Date },
    validSubscription: { type: Boolean },
    isTrial: { type: Boolean },
    subscriptionTrialPeriod: { type: String },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'users' },
    plan: { type: mongoose.Schema.Types.ObjectId, ref: 'plans' }
});

module.exports = mongoose.model('subscriptions', SubscriptionSchema);
