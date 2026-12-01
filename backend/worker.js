const { Worker } = require('bullmq');
const nodemailer = require('nodemailer');
const IORedis = require('ioredis');
require('dotenv').config();

// 1. Email Setup: SMTP
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT),
  secure: true, // true for 465
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const redisConnection = new IORedis({
  host: 'localhost',
  port: 6380,
  maxRetriesPerRequest: null
});

// 2. Worker Logic: Queue se tasks pakarna aur emails bhejna
const worker = new Worker('complaint-tasks', async (job) => {
  const { learnerEmail, learnerName, title, trackingToken, newStatus, learnerId, courseName, category, department, adminEmail, infoMessage } = job.data;

  // Shared branded footer
  const emailFooter = `
    <br/>
    <p style="font-family: Arial, sans-serif; font-size: 14px; color: #333; margin: 4px 0 0 0;">Kind regards,</p>
    <p style="font-family: Arial, sans-serif; font-size: 14px; margin: 4px 0 0 0;">
      <span style="color: #00bcd4; font-weight: bold;">Complaints Management Team || </span><span style="color: #e91e63; font-weight: bold;">Inspire London College</span>
    </p>
  `;

  let subject = '';
  let body = '';

  if (job.name === 'send-email') {
    // ── Email 1: Complaint Submitted – Confirmation ──
    subject = `Complaint Received – Ticket ID ${trackingToken}`;
    body = `
      <div style="font-family: Arial, sans-serif; color: #333; max-width: 650px; line-height: 1.7;">
        <p style="margin: 0 0 6px 0;"><strong>Subject:</strong> Complaint Received – Ticket ID ${trackingToken}</p>
        <p style="margin: 0 0 12px 0;"><strong>Ticket ID:</strong> ${trackingToken}</p>
        <hr style="border: none; border-top: 1px solid #ddd; margin: 16px 0;" />
        <p style="color: #e91e63; font-weight: bold; margin: 0 0 12px 0;">Dear ${learnerName},</p>
        <p style="margin: 0 0 12px 0;">Thank you for contacting us.</p>
        <p style="margin: 0 0 16px 0;">Your complaint titled <strong>"${title}"</strong> has been successfully submitted and registered in our Complaint Management System.</p>
        <p style="margin: 0 0 4px 0;"><strong>Ticket ID:</strong> ${trackingToken}</p>
        <p style="margin: 0 0 4px 0;"><strong>Category:</strong> ${category || 'General'}</p>
        <p style="margin: 0 0 4px 0;"><strong>Date Submitted:</strong> ${new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
        <p style="margin: 0 0 20px 0;"><strong>Current Status:</strong> Submitted</p>
        <p style="margin: 0 0 12px 0;">Our team will review your complaint and provide an update within the defined service timeline.</p>
        <p style="margin: 0 0 12px 0;">You may track the progress of your complaint at any time through the Complaint Management Portal.</p>
        <p style="margin: 0 0 24px 0;">If you need to provide additional information, you may reply directly through your complaint dashboard.</p>
        ${emailFooter}
      </div>
    `;

  } else if (job.name === 'status-update-notification') {
    // ── Email 2/3/4: Status Update (IN_PROGRESS / RESOLVED / CLOSED) ──
    let statusBodyHtml = '';

    if (newStatus === 'IN_PROGRESS' || newStatus === 'OPEN' || newStatus === 'ASSIGNED') {
      subject = `Complaint Status Update – In Progress`;
      statusBodyHtml = `
        <p style="margin: 0 0 12px 0;">This is to inform you that your complaint titled <strong>"${title}"</strong> has been reviewed and is now being actively processed by the relevant department.</p>
        <p style="margin: 0 0 20px 0;">
          <span style="color: #e91e63; font-weight: bold;">Current Status:</span>
          <span style="color: #00bcd4; font-weight: bold;"> In Progress</span>
        </p>
        <p style="margin: 0 0 12px 0;">Our team is working to resolve the matter as quickly as possible. You will be notified once further updates are available.</p>
        <p style="margin: 0 0 12px 0;">You can check the status of your complaint at any time through the Complaint Management System.</p>
        <p style="margin: 0 0 12px 0;">If additional information is required, we will contact you directly through the portal.</p>
        <p style="margin: 0 0 24px 0;">Thank you for your patience and cooperation.</p>
      `;
    } else if (newStatus === 'RESOLVED' || newStatus === 'RESOLVED_PENDING') {
      subject = `Complaint Resolved – Action Completed`;
      statusBodyHtml = `
        <p style="margin: 0 0 12px 0;">We are pleased to inform you that your complaint titled <strong>"${title}"</strong> has now been resolved.</p>
        <p style="margin: 0 0 20px 0;">
          <span style="color: #e91e63; font-weight: bold;">Current Status:</span>
          <span style="color: #00bcd4; font-weight: bold;"> Resolved</span>
        </p>
        <p style="margin: 0 0 12px 0;">Please log in to the Complaint Management Portal to review the resolution details provided by our team.</p>
        <p style="margin: 0 0 12px 0;">If you are satisfied with the outcome, the complaint will be automatically marked as <strong>Closed</strong> after confirmation. Should you require further clarification, you may respond through the portal within the specified timeframe.</p>
        <p style="margin: 0 0 12px 0;">We value your feedback and would appreciate it if you could take a moment to rate our service.</p>
        <p style="margin: 0 0 24px 0;">Thank you for giving us the opportunity to address your concern.</p>
      `;
    } else if (newStatus === 'CLOSED') {
      subject = `Complaint Closed – Ticket ${trackingToken}`;
      statusBodyHtml = `
        <p style="margin: 0 0 12px 0;">Your complaint titled <strong>"${title}"</strong> has now been marked as <strong>Closed</strong>.</p>
        <p style="margin: 0 0 4px 0;"><strong>Ticket ID:</strong> ${trackingToken}</p>
        <p style="margin: 0 0 4px 0;"><strong>Final Status:</strong> Closed</p>
        <p style="margin: 0 0 20px 0;"><strong>Resolution Date:</strong> ${new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
        <p style="margin: 0 0 12px 0;">We trust that your concern has been addressed satisfactorily. If you believe the issue remains unresolved, you may reopen the complaint within 2 days through the portal.</p>
        <p style="margin: 0 0 12px 0;">We value your feedback and continuously strive to improve our services.</p>
        <p style="margin: 0 0 24px 0;">Thank you for your cooperation.</p>
      `;
    } else {
      subject = `Complaint Status Update – ${newStatus}`;
      statusBodyHtml = `
        <p style="margin: 0 0 12px 0;">Your complaint titled <strong>"${title}"</strong> has a new status update.</p>
        <p style="margin: 0 0 20px 0;">
          <span style="color: #e91e63; font-weight: bold;">Current Status:</span>
          <span style="color: #00bcd4; font-weight: bold;"> ${newStatus}</span>
        </p>
        <p style="margin: 0 0 24px 0;">Please log in to the Complaint Management Portal for more details.</p>
      `;
    }

    body = `
      <div style="font-family: Arial, sans-serif; color: #333; max-width: 650px; line-height: 1.7;">
        <p style="margin: 0 0 12px 0;"><strong>Ticket ID:</strong> ${trackingToken}</p>
        <hr style="border: none; border-top: 1px solid #ddd; margin: 16px 0;" />
        <p style="color: #e91e63; font-weight: bold; margin: 0 0 16px 0;">Dear ${learnerName},</p>
        ${statusBodyHtml}
        ${emailFooter}
      </div>
    `;

  } else if (job.name === 'admin-new-complaint') {
    // ── Admin Notification (internal, no learner branding) ──
    subject = `New Complaint Submitted: ${title} [${trackingToken}]`;
    body = `
      <div style="font-family: Arial, sans-serif; color: #333; max-width: 650px; line-height: 1.7;">
        <h2 style="margin: 0 0 16px 0;">New Complaint Received</h2>
        <hr style="border: none; border-top: 1px solid #ddd; margin: 0 0 16px 0;" />
        <p style="margin: 0 0 6px 0;"><strong>Ticket ID:</strong> ${trackingToken}</p>
        <p style="margin: 0 0 6px 0;"><strong>Learner:</strong> ${learnerName} (${learnerId || 'N/A'})</p>
        <p style="margin: 0 0 6px 0;"><strong>Email:</strong> <a href="mailto:${learnerEmail}">${learnerEmail}</a></p>
        <p style="margin: 0 0 6px 0;"><strong>Course:</strong> ${courseName || 'N/A'}</p>
        <p style="margin: 0 0 6px 0;"><strong>Subject:</strong> ${title}</p>
        <p style="margin: 0 0 6px 0;"><strong>Category:</strong> ${category || 'N/A'}</p>
        <p style="margin: 0 0 20px 0;"><strong>Department:</strong> ${department || 'Auto-Assigned'}</p>
        <p style="color: #666; font-size: 13px; margin: 0;">Please log in to the admin dashboard to review and approve this complaint.</p>
        ${emailFooter}
      </div>
    `;

  } else if (job.name === 'request-info-email') {
    // ── Email: Waiting for Learner Response ──
    subject = `Action Required – Additional Information Needed for Ticket ${trackingToken}`;
    body = `
      <div style="font-family: Arial, sans-serif; color: #333; max-width: 650px; line-height: 1.7;">
        <p style="margin: 0 0 6px 0;"><strong>Subject:</strong> Action Required – Additional Information Needed for Ticket ${trackingToken}</p>
        <hr style="border: none; border-top: 1px solid #ddd; margin: 16px 0;" />
        <p style="color: #e91e63; font-weight: bold; margin: 0 0 16px 0;">Dear ${learnerName},</p>
        <p style="margin: 0 0 12px 0;">We are currently reviewing your complaint titled <strong>"${title}"</strong>.</p>
        <p style="margin: 0 0 16px 0;">To proceed further, we require additional information or clarification from your side.</p>
        <p style="margin: 0 0 4px 0;"><strong>Ticket ID:</strong> ${trackingToken}</p>
        <p style="margin: 0 0 16px 0;"><strong>Current Status:</strong> Waiting for Learner Response</p>
        ${infoMessage ? `
          <p style="margin: 0 0 6px 0;"><strong>Message from Admin:</strong></p>
          <div style="margin: 0 0 16px 0; padding: 12px 16px; background: #f9f9f9; border-left: 3px solid #e91e63;">
            <p style="margin: 0; color: #333;">${infoMessage}</p>
          </div>
        ` : ''}
        <p style="margin: 0 0 12px 0;">Please log in to the Complaint Management Portal and provide the requested details at your earliest convenience.</p>
        <p style="margin: 0 0 12px 0;">Kindly note that resolution timelines may pause until the required information is received.</p>
        <p style="margin: 0 0 12px 0;">If we do not receive a response within 2 working days, the complaint may be closed automatically.</p>
        <p style="margin: 0 0 24px 0;">We appreciate your cooperation.</p>
        ${emailFooter}
      </div>
    `;
  }

  const recipientEmail = job.name === 'admin-new-complaint' ? adminEmail : learnerEmail;

  try {
    await transporter.sendMail({
      from: '"ILC Support" <complaints@inspirelondoncollege.co.uk>',
      to: recipientEmail,
      subject: subject,
      html: body
    });
    console.log(`✅ Email sent to: ${recipientEmail} [${job.name}]`);
  } catch (error) {
    console.error(`❌ Email failed for: ${recipientEmail}`, error);
  }
}, { connection: redisConnection });

console.log('🚀 Worker is active and waiting for notification tasks...');