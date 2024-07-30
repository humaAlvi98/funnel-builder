const User = require("../models/user.js");
const jwt = require('jsonwebtoken');
const logger = require('../config/logger.js');
const  global  = require("../../global.js");
const UserSession = require("../models/userSession.js");
const Company = require("../models/company.js");

exports.generateTempSessionId = async (req, res) => {
    try {
        if(!req.body.userId && !req.body.templateId){
            return res.status(400).send({ message: "User id is required" , status: 400});
        }
        const payload = {
            userId: req.body.userId,
            templateId: req.body.templateId,
            redirectTo: `${global.SECOND_FRONTEND_URL}/redirect`
        };
        const options = { expiresIn: '5m' }; // Token expires in 5 minutes
          
        const token = jwt.sign(payload, global.TEMP_TOKEN_SECRET, options);

        return res.status(200).json({ token: token, status: 200 });
    } catch (error) {
        logger.error(error);
        return res.status(500).json({ message: 'Internal server error' , status: 500 });
    }
}
exports.verifyRedirectedSession = async (req, res) => {
    try {
        const token = req.body.token;
        if (!token) {
            return res.status(400).send({ message: 'No token provided', status: 400 });
        }
        
        try {
            const decoded = jwt.verify(token, global.TEMP_TOKEN_SECRET);
            const session = await UserSession.findOne({ user: decoded.userId });
            if(!session){
                return res.status(404).send({ message: 'User session not found', status: 404 });
            }
            const user = await User.findById(decoded.userId);
            let updatedUser = {};
            const company = await Company.findOne({ users: user._id });

            if (company) {
                updatedUser = {
                    ...user.toObject(),
                    company: company.toObject() 
                };

            }
            
            delete updatedUser?.user?.password;
            res.status(200).send( {  user: updatedUser, templateId: decoded.templateId, authToken: session.token, status: 200 });
        } catch (err) {
            return res.status(401).send({message: "Invalid Token", status: 401 });
        }
       
    } catch (error) {
        logger.error(error);
        res.status(500).json({message: 'Internal server error', status: 500});
    }
};