const express = require('express')
const router = express.Router();
const SubscriptionController = require("../controllers/subscription.controller")

router.post('/applyForTrial', SubscriptionController.subscribeForTrial);
// router.patch('/renew/:id', SubscriptionController.renewSubscription);

module.exports = router;
