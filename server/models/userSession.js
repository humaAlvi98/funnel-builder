const mongoose = require('mongoose');

const userSessionSchema = new mongoose.Schema({
  token: {
    type: String,
    required: true
  },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'users' }
});

const userSession = mongoose.model('userSession', userSessionSchema);
module.exports = userSession;
