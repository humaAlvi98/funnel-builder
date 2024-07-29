const mongoose = require('mongoose');
require('../../config/db').connect(); 
const PlanModel = require('../../models/plan');

async function createPlans() {
  try {

    const bodyData =[
        {
            name: 'Pro',
            period: 'monthly',
            price: 79,
            currencyCode: 'USD',
            features: [
                '5 Funnels',
                '2,000 visitors/mo',
                '1 domain incl. SSL',
                'Facebook Pixel, Zapier, and Make'
                
            ]
        },
        {
            name: 'Business',
            period: 'monthly',
            price: 149,
            currencyCode: 'USD',
            features: [
                '10 Funnels',
                '10,000 visitors/mo',
                '3 domain incl. SSL',
                'All direct integrations',
                '2 Workspaces',
                'A/B testing',
                'Custom paths',
                'Remove ads',
                'Custom Favicon',
                'Lead Export',
                'Chat support'
            ]
        },
        {
            name: 'Advanced',
            period: 'monthly',
            price: 299,
            currencyCode: 'USD',
            features: [
                '30 Funnels',
                '30,000 visitors/mo',
                '10 domain incl. SSL',
                'All direct integrations',
                '5 Workspaces',
                'A/B testing',
                'Custom paths',
                'Remove ads',
                'Custom Favicon',
                'Lead Export',
                'Chat support',
                'Custom fonts',
                'Multiple Lead recievers',
                'Smart Personalization',
                'Dynamic Headlines',
                'HTML Embed Block'
            ]
        },
        {
            name: 'Pro',
            period: 'yearly',
            price: 63,
            currencyCode: 'USD',
            features: [
                '5 Funnels',
                '2,000 visitors/mo',
                '1 domain incl. SSL',
                'Facebook Pixel, Zapier, and Make'
                
            ]
        },
        {
            name: 'Business',
            period: 'yearly',
            price: 119,
            currencyCode: 'USD',
            features: [
                '10 Funnels',
                '10,000 visitors/mo',
                '3 domain incl. SSL',
                'All direct integrations',
                '2 Workspaces',
                'A/B testing',
                'Custom paths',
                'Remove ads',
                'Custom Favicon',
                'Lead Export',
                'Chat support'
            ]
        },
        {
            name: 'Advanced',
            period: 'yearly',
            price: 239,
            currencyCode: 'USD',
            features: [
                '30 Funnels',
                '30,000 visitors/mo',
                '10 domain incl. SSL',
                'All direct integrations',
                '5 Workspaces',
                'A/B testing',
                'Custom paths',
                'Remove ads',
                'Custom Favicon',
                'Lead Export',
                'Chat support',
                'Custom fonts',
                'Multiple Lead recievers',
                'Smart Personalization',
                'Dynamic Headlines',
                'HTML Embed Block'
            ]
        }
    ] 
    for(let i = 0; i < bodyData.length; i++){
        await PlanModel.create(bodyData[i]);
    }
    console.log('Created new plans documents');
  } catch (err) {
    console.error('Error creating document:', err);
  } finally {
    mongoose.connection.close();
  }
}

createPlans();
