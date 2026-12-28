import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// Create transporter
const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

// Verify transporter configuration
transporter.verify((error, success) => {
  if (error) {
    console.error('Email transporter error:', error);
  } else {
    console.log('Email service ready');
  }
});

export const sendScheduleEmail = async (toEmail, toName, schedule, isUpdate = false) => {
  try {
    const subject = isUpdate 
      ? 'Waste Collection Schedule Updated' 
      : 'New Waste Collection Schedule';

    const daysOfWeek = {
      0: 'Sunday', 1: 'Monday', 2: 'Tuesday', 3: 'Wednesday',
      4: 'Thursday', 5: 'Friday', 6: 'Saturday'
    };

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #10b981; color: white; padding: 20px; text-align: center; }
          .content { background-color: #f9fafb; padding: 20px; }
          .schedule-box { background-color: white; padding: 15px; margin: 15px 0; border-left: 4px solid #10b981; }
          .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🗑️ Waste Collection Schedule</h1>
          </div>
          <div class="content">
            <p>Dear ${toName},</p>
            <p>${isUpdate ? 'Your waste collection schedule has been updated:' : 'A new waste collection schedule has been created for your area:'}</p>
            
            <div class="schedule-box">
              <h3>Schedule Details</h3>
              <p><strong>Zone:</strong> ${schedule.zone}</p>
              ${schedule.area ? `<p><strong>Area:</strong> ${schedule.area}</p>` : ''}
              <p><strong>Collection Day:</strong> ${daysOfWeek[schedule.day_of_week]}</p>
              <p><strong>Collection Time:</strong> ${schedule.time}</p>
              ${schedule.description ? `<p><strong>Notes:</strong> ${schedule.description}</p>` : ''}
            </div>
            
            <p>Please ensure your waste is ready for collection before the scheduled time.</p>
            <p>Thank you for helping keep our community clean! 🌱</p>
          </div>
          <div class="footer">
            <p>Waste Collection and Environmental Reporting Platform</p>
            <p>This is an automated message. Please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const mailOptions = {
      from: `"Waste Collection Platform" <${process.env.EMAIL_USER}>`,
      to: toEmail,
      subject: subject,
      html: html
    };

    await transporter.sendMail(mailOptions);
    console.log(`Schedule email sent to ${toEmail}`);
  } catch (error) {
    console.error('Send email error:', error);
    throw error;
  }
};

export const sendWelcomeEmail = async (toEmail, toName) => {
  try {
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #10b981; color: white; padding: 20px; text-align: center; }
          .content { background-color: #f9fafb; padding: 20px; }
          .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome to Waste Collection Platform! 🎉</h1>
          </div>
          <div class="content">
            <p>Dear ${toName},</p>
            <p>Thank you for registering with our Waste Collection and Environmental Reporting Platform.</p>
            <p>You can now:</p>
            <ul>
              <li>Report waste collection issues with photos and GPS location</li>
              <li>Track the status of your reports</li>
              <li>View waste collection schedules for your area</li>
              <li>Find nearby recycling points</li>
            </ul>
            <p>Together, we can keep our community clean and healthy! 🌍</p>
          </div>
          <div class="footer">
            <p>Waste Collection and Environmental Reporting Platform</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const mailOptions = {
      from: `"Waste Collection Platform" <${process.env.EMAIL_USER}>`,
      to: toEmail,
      subject: 'Welcome to Waste Collection Platform',
      html: html
    };

    await transporter.sendMail(mailOptions);
    console.log(`Welcome email sent to ${toEmail}`);
  } catch (error) {
    console.error('Send welcome email error:', error);
  }
};
