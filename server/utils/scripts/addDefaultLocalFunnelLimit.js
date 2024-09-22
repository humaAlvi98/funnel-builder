const mongoose = require('mongoose');
const global = require('../../../global');
require('../../config/db').connect();
const User = require('../../models/user');
const Company = require('../../models/company');
const stripe = require('stripe')(global.STRIPE_API_KEY);
const funnelLimits = require('../helpers/plansMapping');

async function addLocalFunnelLimit() {
    try {
      const userList = await User.find({});
      for (let i = 0; i < userList.length; i++){

         await Company.updateOne(
            { users: userList[i]._id},
            {
              $set: {
                'attributes.funnelLimit': 10
              },
            }
        );
      }
      console.log('Added default funnel limit field to company documents.');
    } catch (err) {
      console.error('Error adding default funnel limit:', err);
    } finally {
      mongoose.connection.close(); // Close the connection when done.
    }
  }
  
  addLocalFunnelLimit();


