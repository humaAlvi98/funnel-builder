const mongoose = require('mongoose');

const WorkspaceSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    attributes: { type: Object },
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'companies' }, 
    campaigns: [{ type: mongoose.Schema.Types.ObjectId, ref: 'campaigns' }],
    users: [{ type: mongoose.Schema.Types.ObjectId, ref: 'users' }]
});

module.exports = mongoose.model('workspaces', WorkspaceSchema);
