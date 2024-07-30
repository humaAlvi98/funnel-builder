const CampaignController = require('../controllers/campaign.controller');
const express = require('express')
const router = express.Router();

router.get('/getAll', CampaignController.getAll);
router.post('/create', CampaignController.createCampaign);

module.exports = router;
