const logger = require('../../config/logger');

async function getPlans() {
    try {
        const products = await stripe.products.list({
          active: true,
          expand: ['data.default_price'], 
        });

        const result = products.data.map(product => ({
            priceId: product.default_price?.id,
            planPeriod: product.default_price?.recurring?.interval,
            planType: product.metadata?.planType,  // pro, business, advanced
        }));
       return result;
      } catch(error) {
        logger.error(error);
        throw new Error('Failed to fetch plans');
      }
}

async function getCompanyFunnelsLimit(user) {
    try {
        const products = await getPlans();
        const product = products.find(product => product.priceId === user.pricId);
        const funnelLimit = product? planFunnelMapping[product.planType] : 5;
        return funnelLimit;
    } catch (error) {
        logger.error(error);
        throw new Error('Failed to get company funnels limit');
    }
}

const planFunnelMapping = {
    pro: 5,
    business: 10,
    advanced: 30   
}

module.exports = {
    getPlans,
    getCompanyFunnelsLimit,
}