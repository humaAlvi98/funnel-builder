const CompanyModel = require('../../models/company');
const logger = require('../../config/logger');
const { updateOne } = require('../../models/user');

async function updateCompanyUsage(companyId){
    try {
        let company = await CompanyModel.findById(companyId);

        if (!company) {
            throw new Error('Company not found');
        }
    
        // Initialize usage.campaigns if it does not exist
        if (!company.usage) {
            company.usage = {};
        }
    
        if (!company.usage.campaigns) {
            company.usage.campaigns = 0;
        }
    
        // Increment the number of campaigns
        company.usage.campaigns += 1;
    
        // Save the updated company document
        await CompanyModel.updateOne(
            { _id: companyId },
            { $set: { "usage.campaigns": company.usage.campaigns } }
        )
    
        return company;
    } catch (error) {
        logger.error(error);
        throw new Error('Internal server error');
    }
}

async function decrementCompanyUsage(companyId) {
    try {
        let company = await CompanyModel.findById(companyId);

        if (!company) {
            throw new Error('Company not found');
        }

        // Ensure usage and campaigns fields are initialized
        if (!company.usage) {
            company.usage = {};
        }

        if (!company.usage.campaigns) {
            company.usage.campaigns = 0;
        }

        // Decrement the number of campaigns
        company.usage.campaigns -= 1;

        // Save the updated company document
        await CompanyModel.updateOne(
            { _id: companyId },
            { $set: { "usage.campaigns": company.usage.campaigns } }
        );

        return company;
    } catch (error) {
        logger.error(error);
        throw new Error('Internal server error');
    }
}

module.exports = {
    updateCompanyUsage,
    decrementCompanyUsage
};