const mongoose = require('mongoose');
require('../../config/db').connect();
const User = require('../../models/user');

async function addImageField() {
    try {
      const result = await User.updateMany({}, { $set: { imageUrl: '' } });
      console.log('Added image field to user documents.');
    } catch (err) {
      console.error('Error adding image field:', err);
    } finally {
      mongoose.connection.close(); // Close the connection when done.
    }
  }
  
addImageField();


