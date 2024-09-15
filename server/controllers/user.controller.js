const UserModel = require('../models/user');
const Company = require('../models/company');
const logger = require('../config/logger');
const { sendEmail } = require('../utils/helpers/sendEmail');
const path = require('path');
const globals = require('../../global');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

function generateResetToken(email) {
    const payload = {
        email: email,
    };

    // Sign the token with a secret key and set an expiration time
    const token = jwt.sign(payload, globals.JWT_SECRET, { expiresIn: '1h' }); // Expires in 1 hour
    return token;
}

//retrieve user's stripe customer id 
exports.retrieveCustomerId = async (req, res) => {
    try {
        let id = req.params.id;
        if(!id)
            return res.status(400).send({ message: 'User id is required.', status: 400 });

        // Find the user by ID and retrieve their customer ID
        const user = await UserModel.findById(id);
        if (!user) {
            return res.status(404).send({ message: 'User not found.', status: 404 });
        }
        res.status(200).send({ customerId: user.customerId, userEmail: user.email, status: 200});
    } catch (error) {
        logger.error(error);
        res.status(500).json({ message: 'Internal server error', status: 500 });
    }
};

exports.resetPasswordEmail = async (req, res) => {
    try {
        const email = req.body.email;
        if(!email) {
            return res.status(400).send({ message: 'Email is required.', status: 400 });
        }
        //send password reset email to user
        const resetToken = generateResetToken(email);
        const bodyData = getHtmlBody(resetToken, email);
        const emailOptions = {
            receiverEmail: email,
            subject: 'Password Reset',
            htmlBody: bodyData
        }
        const emailRes = await sendEmail(emailOptions);
        if(emailRes)
            res.status(200).send({ message: 'Email sent successfully.', status: 200 });
        else
            res.status(500).send({ message: 'Unable to send reset password email. Please try again.', status: 500 });
    } catch (error) {
        logger.error(error);
        res.status(500).json({ message: 'Internal server error', status: 500 });
    }
};

function getHtmlBody(resetToken, email){
    const publicDir = path.join(__dirname, '..', '..', 'public',);
    
    const filePath = path.join(publicDir, 'appLogo.jpg');
    //const imageUrl = `${globals.BACKEND_URL}/public/${path.basename(filePath)}`;
    const imageUrl = 'https://i.imgur.com/CauPncT.png'

    const emailHtmlBody = 
    `<div style="font-family: Arial, sans-serif; color: #333333; line-height: 1.6; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #dddddd; border-radius: 10px;">
        <div style="text-align: center;">
            <img src="${imageUrl}" alt="Logo" style="max-width: 100px; margin-bottom: 20px;" />
        </div>
        <h2 style="color: #333333;">Reset your password:</h2>
        <p>You've submitted a password change request. Click the link below to change your password:</p>
        <div style="text-align: center; margin: 20px 0;">
            <a href="${globals.FIRST_FRONTEND_URL}/reset?token=${resetToken}&email=${email}" style="background-color: #3c79e6; color: #ffffff; padding: 10px 20px; text-decoration: none; border-radius: 5px; font-size: 16px;">Change Password</a>
        </div>
        <p>Yours securely,</p>
        <p>Funelia Team</p>
        <p style="color: #999999; font-size: 12px; text-align: center;">Funelia Team</p>
        <p style="color: #999999; font-size: 12px; text-align: center;">Got a question you want us to answer? <a href="https://your-contact-link.com" style="color: #3c79e6;">Get in contact</a></p>
    </div>
    `
    return emailHtmlBody;
}

exports.verifyTokenAndResetPassword = async (req, res) => {
    const { token, newPassword } = req.body;

    try {
        // Verify the token
        const decoded = jwt.verify(token, globals.JWT_SECRET);

        // Extract the email from the decoded token
        const email = decoded.email;

        // Reset the password
        const user = await UserModel.findOne({ email: email });
        if (!user) {
            return res.status(400).send({ message: 'Invalid email.', status: 400 });
        }
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);
        await user.save();

        res.status(200).send({ message: 'Password reset successfully.', status: 200 });
    } catch (error) {
        logger.error(error);
        res.status(400).send({ message: 'Invalid or expired token.', status: 400 });
    }
};

//get user data and his company info
exports.getUserData = async (req, res) => {
    try {
        let id = req.params.id;
        const user = await UserModel.findById(id).select('-password -priceId')
        const userCompany = await Company.findOne({ users: user._id});
        if (!user) {
            return res.status(404).send({ message: 'User not found.', status: 404 });
        }
        res.status(200).send({ user: user, company: userCompany, status: 200});
    } catch (error) {
        logger.error(error);
        res.status(500).json({ message: 'Internal server error', status: 500 });
    }
};

exports.updateUser = async (req, res) => {
    if(req.body === null || Object.keys(req.body).length === 0 ) {
        return res.status(400).send({ message: "Body can not be empty.", status: 400 });
    }
    try {
        const bodyData = req.body;
        if(bodyData.email || bodyData.password || bodyData.customerId || bodyData.hasAccess || bodyData.isDeleted || bodyData.priceId){
            return res.status(400).send({ message: "This field can't be updated.", status: 400 });
        }
        let id = req.params.id;
        const user = await UserModel.findByIdAndUpdate(id, {$set: bodyData}, { new: true })
        if (!user) {
            return res.status(404).send({ message: 'User not found.', status: 404 });
        }
        res.send({ message: "User updated successfully.", status: 200})
    } catch (error) {
        log.error(error);
        res.status(500).json({message: 'Internal server error', status: 500});
    }
};

exports.makeUserSubscribed = async (req, res) => {
    try {
        const { id } = req.body; 
        const user = await UserModel.findById(id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        user.hasAccess = true; 
        await user.save();
        res.status(200).json(user);
    } catch (error) {
        // Handle server errors
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.updateNameAndPassword = async (req, res) => {
    if(req.body === null || Object.keys(req.body).length === 0 ) {
        return res.status(400).send({ message: "Body can not be empty.", status: 400 });
    }
    try {
        const bodyData = req.body;
        if(!bodyData.name && !bodyData.newPassword){
            return res.status(400).send({ message: "Name or password is required.", status: 400 });
        }
        let id = req.params.id;

        const user = await UserModel.findOne({ _id: id });
        if (!user) {
            return res.status(400).send({ message: 'Invalid email.', status: 400 });
        }
        if(bodyData.newPassword){
            const isValidPassword = bcrypt.compareSync(bodyData?.oldPassword, user.password);
            if (!isValidPassword) return res.status(400).json({ message: 'Wrong password.', status:400 });
    
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(bodyData?.newPassword, salt);
        }
        if(bodyData.name)
            user.name = bodyData?.name;

        await user.save();

        res.send({ message: "User updated successfully.", status: 200})
    } catch (error) {
        logger.error(error);
        res.status(500).json({message: 'Internal server error', status: 500});
    }
};
