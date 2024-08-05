const mongoose = require('mongoose');

const TemplateSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    category: { type: String },
    pages: [{ type: mongoose.Schema.Types.ObjectId, ref: 'pages' }],
});

module.exports = mongoose.model('templates', TemplateSchema);
