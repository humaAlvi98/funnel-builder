const mongoose = require('mongoose');

const PlanSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    period: { 
        type: String,
        enum: ['monthly', 'yearly'],
        default: 'monthly'
    },
    price: {
        type: Number
    },
    features: { type: Array }
});

module.exports = mongoose.model('plans', PlanSchema);
