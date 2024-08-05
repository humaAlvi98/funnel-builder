const express = require('express')
const router = express.Router();
const TemplateController = require("../controllers/template.controller")

router.get('/getAll', TemplateController.getAll);
router.get('/getById/:id', TemplateController.getById);
router.get('/getTemplateByInterest', TemplateController.getTemplateByUserInterest);
router.get('/getTemplateCategories', TemplateController.getTemplateCategories);

module.exports = router;
