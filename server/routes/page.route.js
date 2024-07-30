const express = require('express')
const router = express.Router();
const PageController = require("../controllers/page.controller")

router.post('/create', PageController.create);
router.get('/getById/:id', PageController.findOne);
router.patch('/update/:id', PageController.updatePage);

module.exports = router;
