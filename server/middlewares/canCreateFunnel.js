const jwt = require("jsonwebtoken");
const User = require('../models/user.js');
const Session = require('../models/userSession.js');
const  global  = require("../../global.js")
const logger = require("../config/logger.js");
const Company = require("../models/company.js");
const { getCompanyFunnelsLimit } = require("../utils/helpers/companyFunnelsLimit.js")

const canCreateFunnel = async (req, res, next) => {
    const bearerHeader = req.headers['authorization'];
    if (typeof bearerHeader !== 'undefined') {

        const bearer = bearerHeader.split(' ');
        const bearerToken = bearer[1];
        req.token = bearerToken;

        try {
           const userId = req.user?.userId;
           const user = await User.findById(userId);
           const company = await Company.findOne({ users: { $in: [userId] } })
           console.log(company)
           const funnelLimit = await getCompanyFunnelsLimit(user);
           let companyUsageFunnelCount = company?.usage?.campaigns || 0;
           if(companyUsageFunnelCount >= funnelLimit) {
            return res.status(403).send({message: "You have reached your funnel creation limit.", status: 403 });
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

module.exports = canCreateFunnel;

