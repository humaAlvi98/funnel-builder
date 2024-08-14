const nodemailer = require('nodemailer');
const globals = require('../../../global');

async function sendEmail(data) {
  try {
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com', // Your email provider's SMTP server
      port: 587,
      secure: false, // Set to true for SSL/TLS, false for STARTTLS
      auth: {
        user: globals.RECIPIENT_EMAIL,
        pass: globals.APP_PASSWORD, // Your email password or an application-specific password
      },
    });
    const mailOptions = {
        from: globals.RECIPIENT_EMAIL, // Sender email address
        to: data.receiverEmail, // Receiver email address
        subject: data.subject, // Email subject
        text: "", // Plain text body
        html: data.htmlBody,
        attachments: data?.attachments // Attachments
    };
    // Send the email
    const info = await transporter.sendMail(mailOptions);

    console.log('Email sent:', info.messageId);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
}

module.exports = {
    sendEmail
}

//sample data 
// const mailOptions = {
//   receiverEmail: "huma.alvi98@gmail.com", // Receiver email address
//   subject: `Product Review ID: 112`, // Email subject
//   htmlBody: `<p>
//           <b>Customer ID:</b> 8391931
//             <br/>
//             <br/>
//           <b>Order ID:</b> 534532
//             <br/>
//             <br/>
//         </p>`, // HTML body (optional)
// };