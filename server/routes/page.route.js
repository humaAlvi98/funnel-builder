const express = require('express')
const router = express.Router();
const PageController = require("../controllers/page.controller")
const verifyToken = require('../middlewares/auth');

router.post('/create',verifyToken, PageController.create);
router.get('/getById/:id',verifyToken, PageController.findOne);
router.patch('/update/:campaignId/:id',verifyToken, PageController.updatePage);
router.get('/getByDefinedId/:campaignId/:id', PageController.getCampaignPageByUserDefinedId);

module.exports = router;
