const mongoose = require('mongoose');

const userResponsePageSchema = new mongoose.Schema({
    id: { type: String },
    name: { type: String },
    jsonData: { type: Object },
    order: {  type: Number },
    url: { type: String }
});

module.exports = mongoose.model('userResponsePages', userResponsePageSchema);
