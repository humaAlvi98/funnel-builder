// This is your test secret API key.
const stripe = require('stripe')('sk_test_51PgP0oH1UvUvDShpLBNlU2OoD5wRsDbvjQb3sDuU1CBJVYyllHyHNeNMtyZzzXDQojoYx8DDKXP6YBhIRUyFPlUu00UwllXyyC');
// Replace this endpoint secret with your endpoint's unique secret
// If you are testing with the CLI, find the secret by running 'stripe listen'
// If you are using an endpoint defined with the API or dashboard, look in your webhook settings
// at https://dashboard.stripe.com/webhooks
const endpointSecret = 'whsec_c5f065b5e5029b519b5b246d58de5e10d317f589e2a3433a43335db0a26efe5a';

const PaymentInfoModel = require('../models/paymentInfo');
const SubscriptionModel = require('../models/subscription');
const PlanModel = require('../models/plan');
const CompanyModel = require('../models/company');
const WorkspaceModel = require('../models/workspace');
const logger = require('../config/logger');
const UserModel = require('../models/user');

exports.webhook = async (request, response) => {
  let event = request.body;
  // Only verify the event if you have an endpoint secret defined.
  // Otherwise use the basic event deserialized with JSON.parse
    console.log("hello")
    // Get the signature sent by Stripe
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
    case 'checkout.session.completed':
      const sessionData = event.data.object;
      console.log("Session: ", sessionData)
      const { planId, userId } = sessionData.metadata;
      await addUserSubscription(userId,planId);
      break;
    case 'payment_intent.succeeded':
      const paymentIntent = event.data.object;
      console.log(`PaymentIntent for ${paymentIntent.amount} was successful!`);
      await updatePaymentStatus(paymentIntent.metadata.userId, planId, 'paid');
      break;
    default:
      // Unexpected event type
      console.log(`Unhandled event type ${event.type}.`);
  }

  // Return a 200 response to acknowledge receipt of the event
  response.send();
};

async function updatePaymentStatus(userId, planId, status) {
  // Update the database to reflect the new payment status
  const paymentInformation = await PaymentInfoModel.findOne({ user: userId, plan: planId });

  if(paymentInformation){
    const paymentData = {
      status: status,
      updatedAt: Date.now()
    }
    await PaymentInfoModel.findByIdAndUpdate(id, { $set: paymentData }, { new: true});
  }
  else{
    logger.debug('Unable to update payment information');
  }
}

async function addUserSubscription (userId, planId){
  try {
    const userExistingSubscription = await SubscriptionModel.findOne({ user: userId});
    if(userExistingSubscription && userExistingSubscription.status !== 'active'){
      const plan = await PlanModel.findById(planId);

        body.plan = planId;
        body.user = userId;
        body.status = 'active';
        body.startedAt = new Date();
        body.isTrial = false;
        body.validSubscription = true;
        if(plan.period === 'yearly'){
            const subscriptionYears = 1;
            const subscriptionEndDate = new Date(startedAt);
            subscriptionEndDate.setFullYear(subscriptionEndDate.getFullYear() + subscriptionYears);
            body.endedAt = subscriptionEndDate;
        }
        else{
            const endDate = new Date(startedAt);
            endDate.setDate(currentDate.getDate() + 30);
            body.endedAt = endDate;
        }
        const paymentInformation = await PaymentInfoModel.findOne({user: userId });

        if(paymentInformation){
          const paymentData = {
            status: 'pending',
            plan: planId,
            updatedAt: Date.now()
          }
          await SubscriptionModel.findByIdAndUpdate(id, { $set: body }, { new: true});
          await PaymentInfoModel.findByIdAndUpdate(id, { $set: paymentData }, { new: true});
        }
        else{
          logger.debug('Unable to update subscription and payment information');
        }
       
    }
    else{
      const paymentInformation = await PaymentInfoModel.create({user: userId, plan: planId});
      let body = {plan: planId, user: userId}

        body.status = 'active';
        body.startedAt = new Date();

        const endDate = new Date(startedAt);
        endDate.setDate(currentDate.getDate() + 14);
        body.endedAt = endDate;

        body.isTrial = true;
        body.validSubscription = true;
        body.subscriptionTrialPeriod = '14 days';

        const subscription = await SubscriptionModel.create(body);
        const user = await UserModel.findById(userId);
        const workspaceData = {
          name: user.name + ' workspace',
          users: [ userId ]
        }
        const companyData = {
          name: user.name + ' company',
          users: [ userId ]
        }
        await CompanyModel.create(companyData);
        await WorkspaceModel.create(workspaceData);
    }

  } catch (error) {
    logger.error("Error occurred while adding and updating subscription and payment information")
    logger.error(error)
  }
}
