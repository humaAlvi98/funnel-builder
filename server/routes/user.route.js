const express = require('express')
const router = express.Router();
const userController = require("../controllers/user.controller")
const verifyToken = require("../middlewares/auth");

router.get('/retrieveCustomerId/:id', verifyToken, userController.retrieveCustomerId);
router.post('/resetPassword', userController.resetPasswordEmail);
router.post('/updatePassword', userController.verifyTokenAndResetPassword);
router.get('/getById/:id',verifyToken, userController.getUserData);
router.post('/MakeUserSubscribed', verifyToken, userController.makeUserSubscribed);

module.exports = router;
