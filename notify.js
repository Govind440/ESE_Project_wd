const Notification = require('../models/Notification');

let twilioClient = null;
function getTwilio() {
  if (twilioClient) return twilioClient;
  const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN } = process.env;
  if (TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN) {
    twilioClient = require('twilio')(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
  }
  return twilioClient;
}

// Send an SMS to an Indian mobile number. Falls back to DEMO mode (console log)
// when Twilio keys are not configured, so the project runs without paid services.
async function sendSMS(phone10, body) {
  const client = getTwilio();
  if (!client || !process.env.TWILIO_FROM_NUMBER) {
    console.log(`[SMS DEMO] to +91${phone10}: ${body}`);
    return 'demo';
  }
  try {
    await client.messages.create({
      body,
      from: process.env.TWILIO_FROM_NUMBER,
      to: `+91${phone10}`
    });
    return 'sent';
  } catch (err) {
    console.error('SMS failed:', err.message);
    return 'failed';
  }
}

// Saves an in-app notification AND sends an SMS to the registered mobile number.
async function notifyUser(user, { title, message, type }) {
  const delivery = await sendSMS(user.phone, `Sanjeevani: ${message}`);
  return Notification.create({
    user: user._id,
    title,
    message,
    type,
    channel: 'sms',
    delivery
  });
}

module.exports = { sendSMS, notifyUser };
