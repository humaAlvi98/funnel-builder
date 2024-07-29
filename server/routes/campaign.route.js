const CampaignController = require('../controllers/campaign.controller');
const express = require('express')
const router = express.Router();

router.get('/getAll', CampaignController.getAll);

module.exports = router;
