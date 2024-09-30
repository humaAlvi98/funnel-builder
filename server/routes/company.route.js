const CompanyController = require('../controllers/company.controller');
const express = require('express')
const router = express.Router();

router.patch('/updateEmailNotification/:id', CompanyController.updateEmailNotification);

module.exports = router;
