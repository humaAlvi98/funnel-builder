const CampaignIntegrationController = require('../controllers/campaignIntegration.controller');
const express = require('express')
const router = express.Router();
const verifyToken = require('../middlewares/auth');

router.get('/getAllEventsList/:id', verifyToken, CampaignIntegrationController.getAllEventsData);
router.post('/sendMetaEvent', CampaignIntegrationController.sendEvent);

module.exports = router;
