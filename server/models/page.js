const mongoose = require('mongoose');

const PageSchema = new mongoose.Schema({
    jsonData: { type: Object }
});

module.exports = mongoose.model('pages', PageSchema);
