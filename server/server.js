const express = require('express');
require('./config/db').connect();
const cors = require('cors');
const bodyParser = require("body-parser");
const app = express();

const corsOptions = {
  origin: 'http://localhost:3000' // Replace with your specific origin
};
// ----inspector for debugging----- 
// const inspector = require('inspector');
// inspector.open();

//middleware
app.use(cors(corsOptions));

app.use(express.json({ limit: '500mb' }));

app.use(bodyParser.urlencoded({ extended: true }));

// Start server
const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`Server running on port ${port}`));

// Import routes

//Auth route
const AuthRoute = require('./routes/auth.route');
app.use('/auth', AuthRoute);

//Page route
const PageRoute = require('./routes/page.route');
app.use('/page', PageRoute);



