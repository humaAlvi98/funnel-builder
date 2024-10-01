const CampaignController = require('../controllers/campaign.controller');
const express = require('express')
const router = express.Router();
const canCreateFunnel = require('../middlewares/canCreateFunnel');
const verifyToken = require('../middlewares/auth');

router.get('/getAll',verifyToken, CampaignController.getAll);
router.post('/create',verifyToken, CampaignController.createCampaign);
router.get('/getById/:id',verifyToken, CampaignController.getById);
router.delete('/delete/:id',verifyToken, CampaignController.deleteCampaign);
router.patch('/update/:id',verifyToken, CampaignController.update);
router.delete('/deletePage/:id',verifyToken, CampaignController.deleteCampaignPage);
router.post ('/addPage/:id',verifyToken, CampaignController.addCampaignPage);
router.patch('/publish/:id',verifyToken, CampaignController.publishCampaign);
router.get('/getByCompanyId/:id',verifyToken, CampaignController.getCampaignsByCompany);
router.get('/getCampaignPages/:id',verifyToken, CampaignController.getAllCampaignPages);
router.patch('/markFavorite/:id',verifyToken, CampaignController.addCampaignToFavorite);
router.patch('/updateIntegrationCreds/:id',verifyToken, CampaignController.updateUserIntegrationCreds);
router.get('/getCampaignIntegrationData/:id', CampaignController.getCampaignPixelIds);
router.get('/getCampaignFbData/:id',verifyToken, CampaignController.getCampaignFacebookData);

module.exports = router;
