const express = require('express');
require('./config/db').connect();
const cors = require('cors');
const bodyParser = require("body-parser");
const app = express();
const verifyToken = require('./middlewares/auth');

const corsOptions = {
  origin: 'http://localhost:3000' // Replace with your specific origin
};
// ----inspector for debugging----- 
// const inspector = require('inspector');
// inspector.open();

//middleware
app.use(cors(corsOptions));


// Start server
const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`Server running on port ${port}`));

// Import routes

//Stripe webhook
const StripeRoute = require("./routes/stripeWebhooks.route");
app.use("/stripe", bodyParser.raw({ type: '*/*' }), StripeRoute);

app.use(express.json({ limit: '500mb' }));

app.use(bodyParser.urlencoded({ extended: true }));

//Auth route
const AuthRoute = require('./routes/auth.route');
app.use('/auth', AuthRoute);

//Plans route
const PlanRoute = require('./routes/plan.route');
app.use('/plan', PlanRoute);

//User redirection route
const UserRedirectionRoute = require('./routes/userRedirection.route');
app.use('/userRedirection', UserRedirectionRoute);

app.use(verifyToken);

//Subscription route
const SubscriptionRoute = require('./routes/subscription.route');
app.use('/subscription', SubscriptionRoute);

//Page route
const PageRoute = require('./routes/page.route');
app.use('/page', PageRoute);

//Campaign route
const CampaignRoute = require('./routes/campaign.route');
app.use('/campaign', CampaignRoute);

//Template route
const TemplateRoute = require('./routes/template.route');
app.use('/template', TemplateRoute);

//OnBoarding Response route
const OnBoardingResponseRoute = require('./routes/onBoardingResponses.route');
app.use('/onboardingResponse', OnBoardingResponseRoute);

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});

