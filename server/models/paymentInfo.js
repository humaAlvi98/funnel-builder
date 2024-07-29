const mongoose = require('mongoose');

const PaymentInfoSchema = new mongoose.Schema({
    status: { 
        type: String,
        enum: ['pending', 'paid', 'rejected'],
        default: 'pending'
    },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'users' },
    plan: { type: mongoose.Schema.Types.ObjectId, ref: 'plans' },
    createdAt: {
        type: Date,
        default: Date.now()
    },
    updatedAt: {
        type: Date,
        default: Date.now()
    }
});

module.exports = mongoose.model('paymentInfos', PaymentInfoSchema);
