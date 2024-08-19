const CampaignContactController = require('../controllers/campaignContact.controller');
const express = require('express')
const router = express.Router();
const verifyToken = require('../middlewares/auth');

router.get('/getAll/:id', verifyToken, CampaignContactController.findAll);
router.post('/create', CampaignContactController.create);
router.get('/getById/:id', verifyToken, CampaignContactController.findOne);
router.delete('/delete/:id', verifyToken, CampaignContactController.delete);
router.patch('/update/:id', verifyToken, CampaignContactController.update);

module.exports = router;
