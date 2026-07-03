import dotenv from 'dotenv';
dotenv.config();

/**
 * Renders the layout template for modern, mobile-responsive HTML emails.
 */
const renderEmailTemplate = ({ headerTitle, contentHtml, buttonText, buttonUrl, emailType }) => {
  const typeColors = {
    'Announcement': '#db2777', // Pink 600
    'Study Material': '#2563eb', // Blue 600
    'Test Notification': '#7c3aed', // Purple 600
    'General Update': '#4b5563' // Gray 600
  };

  const primaryColor = typeColors[emailType] || '#db2777';

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${headerTitle}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      background-color: #f3f4f6;
      margin: 0;
      padding: 0;
      -webkit-font-smoothing: antialiased;
    }
    .container {
      max-width: 600px;
      margin: 40px auto;
      background-color: #ffffff;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
    }
    .header-banner {
      background: linear-gradient(135deg, ${primaryColor} 0%, #1f2937 100%);
      padding: 32px 24px;
      text-align: center;
    }
    .institute-name {
      color: #ffffff;
      font-size: 24px;
      font-weight: 800;
      letter-spacing: 0.5px;
      margin: 0 0 8px 0;
      text-transform: uppercase;
    }
    .badge {
      display: inline-block;
      background-color: rgba(255, 255, 255, 0.2);
      color: #ffffff;
      font-size: 11px;
      font-weight: 600;
      padding: 4px 12px;
      border-radius: 9999px;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    .content-body {
      padding: 32px 24px;
      color: #1f2937;
      line-height: 1.6;
    }
    .email-title {
      font-size: 20px;
      font-weight: 700;
      margin-top: 0;
      margin-bottom: 20px;
      color: #111827;
    }
    .rich-content {
      font-size: 15px;
      margin-bottom: 28px;
    }
    .rich-content p {
      margin-bottom: 16px;
    }
    .cta-container {
      text-align: center;
      margin: 32px 0;
    }
    .cta-button {
      display: inline-block;
      background-color: ${primaryColor};
      color: #ffffff !important;
      text-decoration: none;
      font-size: 15px;
      font-weight: 600;
      padding: 12px 32px;
      border-radius: 8px;
      box-shadow: 0 4px 6px -1px rgba(219, 39, 119, 0.2);
      transition: background-color 0.2s;
    }
    .footer {
      background-color: #f9fafb;
      padding: 24px;
      text-align: center;
      border-top: 1px solid #f3f4f6;
      font-size: 12px;
      color: #6b7280;
      line-height: 1.5;
    }
    .footer-address {
      font-weight: 500;
      color: #4b5563;
      margin-bottom: 4px;
    }
    .footer-contacts {
      margin-bottom: 12px;
    }
    .footer-unsubscribe {
      margin-top: 16px;
      font-size: 11px;
    }
    .footer-unsubscribe a {
      color: #9ca3af;
      text-decoration: underline;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header-banner">
      <div class="institute-name">ABC Science Academy</div>
      <div class="badge">${emailType}</div>
    </div>
    <div class="content-body">
      <h1 class="email-title">${headerTitle}</h1>
      <div class="rich-content">
        ${contentHtml}
      </div>
      ${buttonText && buttonUrl ? `
      <div class="cta-container">
        <a href="${buttonUrl}" target="_blank" class="cta-button">${buttonText}</a>
      </div>
      ` : ''}
    </div>
    <div class="footer">
      <div class="footer-address">ABC Science Academy &bull; 11th & 12th Coaching Specialists</div>
      <div class="footer-contacts">
        404 Education Hub, Science Park Road, Suite 101<br>
        Contact: +91 98765 43210 &bull; info@abcacademy.com
      </div>
      <div class="footer-unsubscribe">
        You are receiving this because you are an enrolled student at ABC Science Academy.<br>
        <a href="#">Unsubscribe from these notifications</a>
      </div>
    </div>
  </div>
</body>
</html>
  `;
};

/**
 * Sends an email using the Brevo API REST endpoint.
 * Falls back to logging the content to console if no key is configured.
 */
export const sendEmail = async ({ to, subject, html, emailType }) => {
  const recipientList = Array.isArray(to) ? to : [to];

  // Check if API key is valid or placeholder
  const apiKey = process.env.BREVO_API_KEY || process.env.BRAVO_API_KEY;
  const isDummyKey = !apiKey || apiKey === 'placeholder' || apiKey === 'xkeysib-placeholder' || apiKey.startsWith('re_123456789');

  if (isDummyKey) {
    console.log('\n=======================================');
    console.log('       [EMAIL MOCK SENDER LOG]');
    console.log('=======================================');
    console.log(`To: ${recipientList.join(', ')}`);
    console.log(`Subject: ${subject}`);
    console.log(`Type: ${emailType || 'Welcome Email'}`);
    console.log('---------------------------------------');
    console.log('HTML Snippet:');
    console.log(html.substring(0, 1000) + (html.length > 1000 ? '...' : ''));
    console.log('=======================================\n');
    return { success: true, mock: true };
  }

  try {
    const fromAddress = process.env.EMAIL_FROM || 'ABC Science Academy <info@abcacademy.com>';

    // Brevo requires 'to' to be an array of objects
    const brevoTo = recipientList.map(email => ({ email }));

    // Parse fromAddress to extract name and email
    let fromEmail = 'kudkyal2927@gmail.com';
    let fromName = 'ABC Science Academy';

    const match = fromAddress.match(/(.*)<(.*)>/);
    if (match) {
      fromName = match[1].trim();
      fromEmail = match[2].trim();
    } else {
      fromEmail = fromAddress.trim();
      fromName = '';
    }

    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': apiKey,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        sender: { name: fromName, email: fromEmail },
        to: brevoTo,
        subject: subject,
        htmlContent: html
      })
    });

    const data = await response.json();
    if (response.ok) {
      return { success: true, id: data.messageId };
    } else {
      console.error('Brevo API Error details:', data);
      throw new Error(data.message || 'Error from Brevo API');
    }
  } catch (error) {
    console.error('Failed to send email via Brevo API:', error.message);
    throw error;
  }
};

/**
 * Service to send a customized notification email.
 */
export const sendNotificationEmail = async ({ to, title, body, emailType, resourceLink, attachmentLink }) => {
  let btnText = '';
  let btnUrl = '';

  if (resourceLink) {
    btnText = 'Access Study Resource';
    btnUrl = resourceLink;
  } else if (attachmentLink) {
    btnText = 'Download Attachment';
    btnUrl = attachmentLink;
  }

  const html = renderEmailTemplate({
    headerTitle: title,
    contentHtml: body,
    buttonText: btnText,
    buttonUrl: btnUrl,
    emailType: emailType
  });

  return await sendEmail({
    to: to,
    subject: `[${emailType}] ${title}`,
    html: html,
    emailType: emailType
  });
};

/**
 * Service to send a beautiful student Welcome Email.
 */
export const sendWelcomeEmail = async (student) => {
  const contentHtml = `
    <p>Dear <strong>${student.name}</strong>,</p>
    <p>Welcome to <strong>ABC Science Academy</strong>! We are thrilled to have you join our specialized coaching institute for 11th & 12th Science.</p>
    <p>Below are your enrollment details:</p>
    <table style="width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 14px; text-align: left;">
      <tr style="border-bottom: 1px solid #e5e7eb;">
        <th style="padding: 8px 0; color: #4b5563;">Class</th>
        <td style="padding: 8px 0; font-weight: 600;">${student.class}</td>
      </tr>
      <tr style="border-bottom: 1px solid #e5e7eb;">
        <th style="padding: 8px 0; color: #4b5563;">Subjects Enrolled</th>
        <td style="padding: 8px 0; font-weight: 600;">${student.subjectsEnrolled.join(', ')}</td>
      </tr>
      <tr style="border-bottom: 1px solid #e5e7eb;">
        <th style="padding: 8px 0; color: #4b5563;">Login Email</th>
        <td style="padding: 8px 0; font-weight: 600;">${student.email}</td>
      </tr>
    </table>
    <p>You can use your registered email to log into the academy portal to access notes, announcements, schedule notifications, and more.</p>
    <p>If you have any questions or require administrative assistance, please contact the support desk immediately.</p>
    <p>Best regards,<br>Academic Team &bull; ABC Science Academy</p>
  `;

  const html = renderEmailTemplate({
    headerTitle: `Welcome to ABC Science Academy, ${student.name}!`,
    contentHtml: contentHtml,
    buttonText: 'Access Student Portal',
    buttonUrl: 'http://localhost:5173/login',
    emailType: 'Announcement'
  });

  return await sendEmail({
    to: student.email,
    subject: `Welcome to ABC Science Academy!`,
    html: html,
    emailType: 'Announcement'
  });
};
