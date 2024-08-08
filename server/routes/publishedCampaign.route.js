const express = require('express')
const router = express.Router();
const CampaignController = require("../controllers/campaign.controller");

router.get('/getById/:id', CampaignController.getPublishedCampaign);

module.exports = router;
