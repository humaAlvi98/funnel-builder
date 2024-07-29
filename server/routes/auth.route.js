const express = require('express')
const router = express.Router();
const AuthController = require("../controllers/auth.controller")
const verifyToken = require("../middlewares/auth")

router.post('/signup', AuthController.signup);
router.post('/login', AuthController.login);
router.post('/logout', AuthController.logout);
router.post('/verifySession', AuthController.verifyUserSession);

module.exports = router;
