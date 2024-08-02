const express = require('express')
const router = express.Router();
const userController = require("../controllers/user.controller")

router.get('/retrieveCustomerId/:id', userController.retrieveCustomerId);

module.exports = router;
