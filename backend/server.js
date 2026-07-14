const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Create transporter
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false, 
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  },
  tls: {
    rejectUnauthorized: false
  }
});

// Verify transporter
transporter.verify((error, success) => {
  if (error) {
    console.error('Email transporter error:', error);
  } else {
    console.log('Server is ready to send emails');
  }
});

// Contact form endpoint
app.post('/api/contact', async (req, res) => {
  const { name, email, subject, message } = req.body;

  // Validation
  if (!name || !email || !subject || !message) {
    return res.status(400).json({ 
      success: false, 
      message: 'All fields are required' 
    });
  }

  try {
    // Email to you (notification)
    const mailToYou = {
      from: `"${name}" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
      replyTo: email, // User's email for easy reply
      to: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      subject: `New Contact Form: ${subject}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2d4a36;">New Contact Form Submission</h2>
          <div style="background: #f5f3ed; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p><strong>From:</strong> ${name}</p>
            <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
            <p><strong>Subject:</strong> ${subject}</p>
          </div>
          <div style="margin: 20px 0;">
            <h3 style="color: #2d4a36;">Message:</h3>
            <p style="line-height: 1.6;">${message.replace(/\n/g, '<br>')}</p>
          </div>
          <div style="margin: 30px 0; padding: 15px; background: #e8f5e9; border-radius: 8px;">
            <p style="margin: 0; color: #2d4a36;">
              💡 <strong>Tip:</strong> Click "Reply" to respond directly to ${email}
            </p>
          </div>
          <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;">
          <p style="color: #888; font-size: 12px;">
            This email was sent from your contact form at codedbyklaudia.co.uk
          </p>
        </div>
      `,
      text: `
New Contact Form Submission

From: ${name}
Email: ${email}
Subject: ${subject}

Message:
${message}

Reply to this email to respond directly to ${email}
      `
    };

    // Confirmation email to user
    const mailToUser = {
      from: `"${process.env.EMAIL_FROM_NAME || 'Klaudia - CodedByKlaudia'}" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
      replyTo: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: email,
      subject: `Message Received: ${subject}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2d4a36;">Thank You for Reaching Out!</h2>
          <p>Hi ${name},</p>
          <p style="line-height: 1.6;">
            Thank you for contacting me! I've received your message about 
            "<strong>${subject}</strong>" and will get back to you as soon as possible.
          </p>
          <div style="background: #f5f3ed; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #2d4a36; margin-top: 0;">Your Message:</h3>
            <p style="line-height: 1.6; color: #555;">${message.replace(/\n/g, '<br>')}</p>
          </div>
          <p style="line-height: 1.6;">
            I typically respond within 24-48 hours. If you need immediate assistance, 
            feel free to reach out via social media.
          </p>
          <div style="margin: 30px 0;">
            <p style="margin: 5px 0;"><strong>Best regards,</strong></p>
            <p style="margin: 5px 0; color: #2d4a36;">Klaudia Kulawik</p>
            <p style="margin: 5px 0; color: #778d74;">Web Developer & Designer</p>
            <p style="margin: 5px 0;">
              <a href="https://codedbyklaudia.co.uk" style="color: #778d74;">codedbyklaudia.co.uk</a>
            </p>
          </div>
          <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;">
          <p style="color: #888; font-size: 12px;">
            This is an automated confirmation email. Please do not reply directly to this message.
          </p>
        </div>
      `,
      text: `
Hi ${name},

Thank you for contacting me! I've received your message about "${subject}" and will get back to you as soon as possible.

Your Message:
${message}

I typically respond within 24-48 hours. If you need immediate assistance, feel free to reach out via social media.

Best regards,
Klaudia Kulawik
Web Developer & Designer
codedbyklaudia.co.uk
      `
    };

    // Send both emails
    await transporter.sendMail(mailToYou);
    await transporter.sendMail(mailToUser);

    res.status(200).json({ 
      success: true, 
      message: 'Message sent successfully!' 
    });

  } catch (error) {
    console.error('Error sending email:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to send message. Please try again.' 
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});