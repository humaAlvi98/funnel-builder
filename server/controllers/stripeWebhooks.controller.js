const global = require('../../global');
const stripe = require('stripe')(global.STRIPE_API_KEY);
const endpointSecret = global.STRIPE_WEBHOOK_SECRET;
const logger = require('../config/logger');
const UserModel = require('../models/user');
const CompanyModel = require('../models/company');
const WorkspaceModel = require('../models/workspace');

exports.webhook = async (request, response) => {
  let event = request.body;
    const signature = request.headers['stripe-signature'];
    try {
      event = stripe.webhooks.constructEvent(
        request.body,
        signature,
        endpointSecret
      );
    } catch (err) {
      console.log(`⚠️  Webhook signature verification failed.`, err.message);
      return response.sendStatus(400);
    }

  // Handle the event
  switch (event.type) {
    /*
    case 'customer.created': 
      const customerData = event.data.object;
      await UserModel.updateOne(
        { name: "huma" },
        {
          $set: {
            customerId: customerData.id,
            hasAccess: true
          },
        }
      )
      break; 
    */
    case 'customer.subscription.created':
      const customerSubsData = event.data.object;
      let customerId = customerSubsData.customer;
      let priceId = customerSubsData.plan.id;
      await UserModel.updateOne(
        { customerId: customerId },
        {
          $set: {
            priceId: priceId,
            hasAccess: true
          },
        }
      );
      await addUserOtherData(customerId);
      break;
    case 'customer.subscription.deleted':
      const subscription = event.data.object;
      await UserModel.updateOne(
        { customerId: subscription.customer },
        {
          $set: {
            hasAccess: false
          },
        }
      );
      break;
    case 'invoice.payment_failed':
      const failedPayment = event.data.object;
      await UserModel.updateOne(
        { customerId: failedPayment.customer },
        {
          $set: {
            hasAccess: false
          },
        }
      );
      break;  
    case 'invoice.paid':
      const paidInvoice = event.data.object;
      await UserModel.updateOne(
        { customerId: paidInvoice.customer },
        {
          $set: {
            hasAccess: true
          },
        }
      );
      break;
    case 'customer.subscription.updated':
      const updatedSubscription = event.data.object;
      await UserModel.updateOne(
        { customerId: updatedSubscription.customer },
        {
          $set: {
            hasAccess: true
          },
        }
      );      
      break;       
    default:
      // Unexpected event type
  }

  // Return a 200 response to acknowledge receipt of the event
  response.send();
};

async function addUserOtherData(customerId){
  try {
    const user = await UserModel.findOne({customerId: customerId});
    const workspaceData = {
      name: user.name + "'s" +" workspace",
      attributes: { "type": "default" },
      users: [ user._id ]
    }
    const companyData = {
      name: user.name + "'s" +" company",
      users: [ user._id ]
    }

    const workspace = await WorkspaceModel.create(workspaceData);
    companyData.workspaces = workspace?._id;
    await CompanyModel.create(companyData);
  } catch (error) {
    logger.debug(error);
  }
}
