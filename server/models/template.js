const mongoose = require('mongoose');

const TemplateSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    category: { type: String },
    description: { type: String },
    templateImage: { type: String },
    pageImages: { type: Array },
    bgColor: { type: String },
    pages: [{ type: mongoose.Schema.Types.ObjectId, ref: 'pages' }],
});

module.exports = mongoose.model('templates', TemplateSchema);
