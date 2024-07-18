const jwt = require("jsonwebtoken");
const User = require('../models/user.js');
const Session = require('../models/userSession.js');
const  global  = require("../../global.js")

const verifyToken = async (req, res, next) => {
    const bearerHeader = req.headers['authorization'];
    if (typeof bearerHeader !== 'undefined') {

        const bearer = bearerHeader.split(' ');
        const bearerToken = bearer[1];
        req.token = bearerToken;

        try {
            const decoded = jwt.verify(bearerToken, global.ACCESS_TOKEN_SECRET);
        
             const session = await Session.findOne({ token: bearerToken });
            if(session)
            {
              const user = await User.findOne({ _id: session.user })
              req.user = {...decoded, role: user.role};
            }
            else
              return res.status(401).send({ message:"Invalid Token. Please Login.", status: 401 });
        } catch (err) {
            return res.status(401).send({message: "Invalid Token", status: 401 });
        }
    }else{
        return res.status(403).send({message: "A token is required for authentication.", status: 403});
    }
  return next();
};

module.exports = verifyToken;
