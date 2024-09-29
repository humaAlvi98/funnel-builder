const CompanyController = require('../controllers/company.controller');
const express = require('express')
const router = express.Router();

router.patch('/updateEmailNotification/:id', CompanyController.updateEmailNotification);
router.patch('/updateIntegrationCreds/:id', CompanyController.updateUserIntegrationCreds);

module.exports = router;
