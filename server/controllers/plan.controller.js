const global = require('../../global');
const stripe = require('stripe')(global.STRIPE_API_KEY);

exports.getAllPlans = async (req, res) => {
  
    try {
      const products = await stripe.products.list({
        active: true,
        expand: ['data.default_price'], 
      });
      res.status(200).json({data: products.data, status:200});
    } catch(error) {
        res.status(500).json({message: error.message, status: 500});
    }
  };