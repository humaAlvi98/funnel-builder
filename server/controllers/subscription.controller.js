const SubscriptionModel = require('../models/subscription');
const logger = require('../config/logger');
const PlanModel = require('../models/plan');

exports.subscribeForTrial = async (req, res) => {
    try {
        const { planId, userId} = req.body;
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

        res.status(200).send({ message: 'Subscription created successfully', data: subscription, status: 200 });
    } catch (error) {
        logger.error(error);
        res.status(500).send({ message: 'Error creating subscription', status: 500 });
    }
};

exports.renewSubscription = async (req, res) => {
    try {
        const id = req.params.id;
        const { planId, userId} = req.body;
        let body = {}

        const userSubscription = await SubscriptionModel.findById(id);
        if(!userSubscription){
            return res.status(404).send({ message: 'Subscription not found', status: 404 });
        }
        if(userSubscription.status  === 'active'){
            return res.status(403).send({ message: 'Subscription is already active', status: 403 });
        }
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
 
     
        await SubscriptionModel.findByIdAndUpdate(id, { $set: body }, { new: true});

        res.status(200).send({ message: 'Subscription updated successfully', status: 200 });
    } catch (error) {
        logger.error(error);
        res.status(500).send({ message: 'Error updating subscription', status: 500 });
    }
};