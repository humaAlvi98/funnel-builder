const UserModel = require('../models/user');
const logger = require('../config/logger');

//retrieve user's stripe customer id 
exports.retrieveCustomerId = async (req, res) => {
    try {
        let id = req.params.id;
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


