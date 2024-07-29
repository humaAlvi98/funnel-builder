const express = require('express')
const router = express.Router();
const StripeController = require("../controllers/stripeWebhooks.controller")

router.post('/webhook', StripeController.webhook);

module.exports = router;
