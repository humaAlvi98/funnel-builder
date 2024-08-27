const CampaignUserResponseController = require('../controllers/campaignUserResponse.controller');
const express = require('express')
const router = express.Router();
const verifyToken = require('../middlewares/auth');

router.get('/getAllCampaignResponses/:id', verifyToken, CampaignUserResponseController.getAllCampaignUserResponses);
router.post('/create', CampaignUserResponseController.addUserCampaignResponse);
router.delete('/delete/:id', verifyToken, CampaignUserResponseController.deleteCampaignUserResponse);
// router.patch('/update/:id', verifyToken, CampaignContactController.update);

module.exports = router;
