const express = require('express')
const router = express.Router();
const UserRedirectionController = require("../controllers/userRedirection.controller")
const verifyToken = require('../middlewares/auth');

router.post('/tempToken', verifyToken, UserRedirectionController.generateTempSessionId);
router.post('/verifySession', UserRedirectionController.verifyRedirectedSession);

module.exports = router;
