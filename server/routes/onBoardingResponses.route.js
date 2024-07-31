const onBoardingController = require('../controllers/onBoardingResponses.controller');
const express = require('express')
const router = express.Router();

router.post('/add', onBoardingController.create);
router.get('/getById/:id', onBoardingController.findOne);

module.exports = router;
