const User = require("../models/user");
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const logger = require('../config/logger.js');
const  global  = require("../../global.js");
const validator = require('validator');
const mongoSanitize = require('mongo-sanitize');
const UserSession = require("../models/userSession.js");
const stripe = require('stripe')(global.STRIPE_API_KEY);
const Company  = require('../models/company.js');
const WorkspaceModel = require('../models/workspace.js');

exports.signup = async (req, res) => {
    try {
        if (req.body === null || Object.keys(req.body).length === 0 ){
            return res.status(400).send({ message: "Body can not be empty.", status: 400 });
        }
        else
        {   
            const userPassword = req.body.password;
            const userEmail = req.body.email;
            const name = req.body.name;

            const isValidEmail = validator.isEmail(userEmail); //email validator 
            if(isValidEmail==false){
                return res.status(400).json({ message: 'Not a valid email address', status:400});
            }
            let updatedBody = req.body;

            const salt = await bcrypt.genSalt(10);
            updatedBody.password = await bcrypt.hash(userPassword, salt);

            //Creating customer on stripe as well
            const customer = await stripe.customers.create({
                name: name,
                email: userEmail,
            });
            
            updatedBody.customerId = customer?.id;
            const newUser = await User.create(updatedBody);
            const token = jwt.sign({ userId: newUser._id }, global.ACCESS_TOKEN_SECRET, {expiresIn: "1d"});
            const refreshToken = jwt.sign({ userId: newUser._id }, global.REFRESH_TOKEN_SECRET, {expiresIn: "1d"});
           
            const session = new UserSession({token: token , user: newUser._id});
            await session.save();
  
            // Set the user in the session
            req.user = newUser;
            //check user subscription
            let userSubscription = false;
            const data = await addUserOtherData(newUser)
            //convert user object to a plain js object
            let updatedUser = { ...newUser.toObject()};
            delete updatedUser.password;

            res.send({
                message: "User created successfully.",
                data: newUser, 
                api_token: token,
                company: data,
                subscription: userSubscription,
                status: 200
            });
        }
    } catch (error) {
        logger.error(error)
        if (error.name === 'MongoServerError' && error.code === 11000) {
            // Handle duplication key error
            const errorMessage = 'Email already in use.';
            res.status(400).json({ message: errorMessage , status: 400});
        } else {
            // Handle other types of errors
            logger.error(error)
            res.status(500).json({ message: 'An unexpected error occurred.' , status: 500});
        }
    }
};

exports.login = async (req, res) => {
    try {
        if (req.body === null || Object.keys(req.body).length === 0 ){
            return res.status(400).send({ message: "Body can not be empty.", status: 400 });
        }

        const sanitizedInput = mongoSanitize(req.body);
        const { email, password } = sanitizedInput;
        const isValidEmail = validator.isEmail(email);

        if(isValidEmail==false){
          return res.status(400).json({ message: 'Not a valid email address.', status:400});
        }

        const user = await User.findOne({ email: email, 'isDeleted': false });
        if (!user) return res.status(404).json({ message: 'User not found.', status: 404 });

          //Check if password is correct
          const isValidPassword = bcrypt.compareSync(password, user.password);
          if (!isValidPassword) return res.status(400).json({ message: 'Invalid credentials.', status:400 });
      
          // Generate access and refresh token 
          const token = jwt.sign({ userId: user._id }, global.ACCESS_TOKEN_SECRET, {expiresIn: "1d"});
          const refreshToken = jwt.sign({ userId: user._id }, global.REFRESH_TOKEN_SECRET, {expiresIn: "1d"});
         
          await UserSession.deleteMany({ user: user._id })
          const session = new UserSession({token: token , user: user._id});
          await session.save();

          // Set the user in the session
          req.user = user;
          //check user subscription
          let userSubscription = user.hasAccess ? user.hasAccess : false;
          const company = await Company.findOne({ users: { $in: [user._id] } })
          //convert user object to a plain js object
          let updatedUser = { ...user.toObject()};
          delete updatedUser.password;
          res.status(200).json({ message: 'Login successful.', api_token: token, user: updatedUser, subscription: userSubscription, company: company, status:200});

    } catch (error) {
       logger.error(error)
       res.status(500).json({ message: 'Login failed.', status:500});
    }
};

exports.logout = async (req, res) => {
    try {
   
        let bearerToken = '';
        const bearerHeader = req.headers['authorization'];
        if (typeof bearerHeader !== 'undefined') {
            const bearer = bearerHeader.split(' ');
            bearerToken = bearer[1];
        }
        else {
            return res.status(400).send({ message: "Undefined token." , status: 400});
        }
    
        const session = await UserSession.findOne({ token: bearerToken });
    
        if (!session) {
           return res.status(400).send({ message: "Session does not exist or user already logged out." , status: 400});
        }
    
        await UserSession.deleteMany({ user: session.user });
    
        return res.status(200).send({ message: "Logout Successfully.", status: 200});
    
    }catch (error) {
        logger.error(error);
        res.status(500).json({ message: 'Token Failed.', status: 500 });
    }  
};

exports.verifyUserSession = async (req, res) => {
    try {
        const bearerHeader = req.headers['authorization'];
        if (typeof bearerHeader !== 'undefined') {
    
            const bearer = bearerHeader.split(' ');
            const bearerToken = bearer[1];
            req.token = bearerToken;
    
            try {
                const decoded = jwt.verify(bearerToken, global.ACCESS_TOKEN_SECRET);
            
                const session = await UserSession.findOne({ token: bearerToken });
                if(session)
                {
                  const user = await User.findOne({ _id: session.user })
                  res.status(200).send( { isValidSession: true, isSubscription: user?.hasAccess, status: 200 });
                }
                else
                  return res.status(401).send({ message: "Invalid Token. Please Login", isValidSession: false, status: 401 });
            } catch (err) {
                return res.status(401).send({message: "Invalid Token", isValidSession: false, status: 401 });
            }
        }else{
            return res.status(403).send({message: "A token is required for authentication", isValidSession: false, status: 403});
        }
    } catch (error) {
        logger.error(error);
        res.status(500).json({message: 'Internal server error', status: 500});
    }
};

async function addUserOtherData(user){
    try {
      const workspaceData = {
        name: user.name + "'s" +" workspace",
        attributes: { "type": "default" },
        users: [ user._id ]
      }
      const companyData = {
        name: user.name + "'s" +" company",
        users: [ user._id ]
      }
  
      const workspace = await WorkspaceModel.create(workspaceData);
      companyData.workspaces = workspace?._id;
      companyData.defaultWorkspace = workspace?._id;
      companyData.attributes = {
        leadEmailNotify: false
      };
      const data = await Company.create(companyData);
      return data;
    } catch (error) {
      logger.debug(error);
    }
}
