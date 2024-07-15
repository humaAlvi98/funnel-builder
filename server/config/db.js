const mongoose = require('mongoose')
require('dotenv').config();
const global = require('../../global.js')

exports.connect = () => {
// Connect to MongoDB
mongoose.connect(global.DB_CONNECTION_STRING, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.log(err));
};