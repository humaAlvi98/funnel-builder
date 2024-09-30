const CampaignIntegrationController = require('../controllers/campaignIntegration.controller');
const express = require('express')
const router = express.Router();

router.post('/saveCustomActions/:id', CampaignIntegrationController.saveCustomActions);
router.get('/getAllEventsList/:id', CampaignIntegrationController.getAllEventsData);

module.exports = router;
