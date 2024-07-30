const mongoose = require('mongoose');

const PageSchema = new mongoose.Schema({
    name: { type: String },
    jsonData: { type: Object },
    order: {  type: Number },
    url: { type: String }
});

module.exports = mongoose.model('pages', PageSchema);
