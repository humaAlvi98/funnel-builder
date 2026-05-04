require('dotenv').config();
const express = require('express');
require('./config/db').connect();
const cors = require('cors');
const bodyParser = require("body-parser");
const app = express();
const verifyToken = require('./middlewares/auth');
const path = require('path');
const isSubscriptionValid = require('./middlewares/isSubscriptionValid');

const corsOptions = {
  origin: ['http://localhost:3000', 'http://localhost:3001', 'http://192.168.0.13:3000', 'http://192.168.0.13:3001', 'http://192.168.0.13', 'http://funelia.ddns.net:3000', 'http://funelia.ddns.net:3001', 'http://funelia.ddns.net'] // Replace with your specific origin
};
// ----inspector for debugging----- 
// const inspector = require('inspector');
// inspector.open();

//middleware
app.use(cors(corsOptions));

// Middleware to parse raw body for webhook verification
app.use('/stripe/webhook', bodyParser.raw({ type: 'application/json' }));

app.use(express.json({ limit: '500mb' }));

app.use(bodyParser.urlencoded({ extended: true }));

app.use('/public', express.static(path.join(__dirname, '..', 'public')));

// Start server
const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`Server running on port ${port}`));

// Import routes

// Stripe route
const StripeRoute = require('./routes/stripeWebhooks.route');
app.use('/stripe', StripeRoute);

//Auth route
const AuthRoute = require('./routes/auth.route');
app.use('/auth', AuthRoute);

//Plans route
const PlanRoute = require('./routes/plan.route');
app.use('/plan', PlanRoute);

//User redirection route
const UserRedirectionRoute = require('./routes/userRedirection.route');
app.use('/userRedirection', UserRedirectionRoute);

//Published campaign route
const PublishedCampaignRoute = require('./routes/publishedCampaign.route');
app.use('/publishedCampaign', PublishedCampaignRoute);

//Campaign contact route
const ContactRoute = require('./routes/campaignContact.route');
app.use('/campaignContact', ContactRoute);

//User route
const UserRoute = require('./routes/user.route');
app.use('/user', UserRoute);

//Page route
const PageRoute = require('./routes/page.route');
app.use('/page', PageRoute);

//User Response route

const UserResponseRoute = require('./routes/campaignUserResponse.route');
app.use('/userResponse', UserResponseRoute);

//Campaign route
const CampaignRoute = require('./routes/campaign.route');
app.use('/campaign', CampaignRoute);

//CampaignIntegration route
const CampaignIntegrationRoute = require('./routes/campaignIntegration.route');
app.use('/campaignIntegration', CampaignIntegrationRoute);

app.use(verifyToken);

//Template route
const TemplateRoute = require('./routes/template.route');
app.use('/template', TemplateRoute);

//OnBoarding Response route
const OnBoardingResponseRoute = require('./routes/onBoardingResponses.route');
app.use('/onboardingResponse', OnBoardingResponseRoute);

//Workspace route
const WorkspaceRoute = require('./routes/workspace.route');
app.use('/workspace', WorkspaceRoute);

//Auth route
const CompanyRoute = require('./routes/company.route');
app.use('/company', CompanyRoute);

app.use((req, res, next) => {
  res.status(404).json({
    error: 'API not found',
    status: 404
  });
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});

