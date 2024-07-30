const express = require('express')
const router = express.Router();
const TemplateController = require("../controllers/template.controller")

router.get('/getAll', TemplateController.getAll);
router.get('/getById/:id', TemplateController.getById);

module.exports = router;
