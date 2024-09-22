const mongoose = require('mongoose');
const global = require('../../../global');
require('../../config/db').connect();
const User = require('../../models/user');
const Company = require('../../models/company');
const stripe = require('stripe')(global.STRIPE_API_KEY);
const funnelLimits = require('../helpers/plansMapping');

async function addFunnelLimit() {
    try {
      const userList = await User.find({});
      for (let i = 0; i < userList.length; i++){

         let customerId = userList[i].customerId;
         const subscription = await stripe.subscriptions.retrieve(customerId);
         const subscriptionItem = subscription.items.data[0]; 
         const priceId = subscriptionItem.price.id;
         const lookupKey = subscriptionItem.price.lookup_key;
         const funnelLimit = funnelLimits[lookupKey] || 3; 
         await Company.updateOne(
            { users: userList[i]._id},
            {
              $set: {
                'attributes.funnelLimit': funnelLimit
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
  
  addFunnelLimit();


