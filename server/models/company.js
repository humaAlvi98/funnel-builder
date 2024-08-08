const mongoose = require('mongoose');

const CompanySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    attributes: { type: Object },
    limitations: { type: Object },
    usage: { type: Object , default: { campaigns: 0 }},
    workspaces: [{ type: mongoose.Schema.Types.ObjectId, ref: 'workspaces' }],
    users: [{ type: mongoose.Schema.Types.ObjectId, ref: 'users' }],
    defaultWorkspace: { type: mongoose.Schema.Types.ObjectId, ref: 'workspaces' }
});

module.exports = mongoose.model('companies', CompanySchema);
