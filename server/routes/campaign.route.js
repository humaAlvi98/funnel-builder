const CampaignController = require('../controllers/campaign.controller');
const express = require('express')
const router = express.Router();
const canCreateFunnel = require('../middlewares/canCreateFunnel');

router.get('/getAll', CampaignController.getAll);
router.post('/create', CampaignController.createCampaign);
router.get('/getById/:id', CampaignController.getById);
router.delete('/delete/:id', CampaignController.deleteCampaign);
router.patch('/update/:id', CampaignController.update);
router.delete('/deletePage/:id', CampaignController.deleteCampaignPage);
router.post ('/addPage/:id', CampaignController.addCampaignPage);
router.patch('/publish/:id', CampaignController.publishCampaign);
router.get('/getByCompanyId/:id', CampaignController.getCampaignsByCompany);
router.get('/getCampaignPages/:id', CampaignController.getAllCampaignPages);
router.patch('/markFavorite/:id', CampaignController.addCampaignToFavorite);
router.patch('/updateIntegrationCreds/:id', CampaignController.updateUserIntegrationCreds);

module.exports = router;
