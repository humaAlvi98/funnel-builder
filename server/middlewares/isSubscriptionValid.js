const jwt = require("jsonwebtoken");
const User = require('../models/user.js');
const Session = require('../models/userSession.js');
const  global  = require("../../global.js")
const logger = require("../config/logger.js");

const isSubscriptionValid = async (req, res, next) => {

    const bearerHeader = req.headers['authorization'];
    if (typeof bearerHeader !== 'undefined') {

        const bearer = bearerHeader.split(' ');
        const bearerToken = bearer[1];
        req.token = bearerToken;

        try {
           const userId = req.user?.userId;
           const user = await User.findById(userId);
            if(user){
                if(user?.hasAccess !== true){
                    return res.status(403).send({message: "Your subscription isn't valid.", status: 403 });
                }
            }

        } catch (err) {
            logger.error(err);
            return res.status(401).send({message: "Internal server error.", status: 401 });
        }
    }else{
        return
    }
  return next();
};

module.exports = isSubscriptionValid;

