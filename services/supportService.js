const {SupportRequest} = require('../models');
const emailService = require('./emailService');

const contactSupport = async (data) => {
  const {name, email, message} = data;

  // 1. Log request to database
  const request = await SupportRequest.create({
    name,
    email,
    message,
  });

  // 2. Dispatch real-time Brevo transactional email
  await emailService.sendSupportEmail(name, email, message);

  return request;
};

module.exports = {
  contactSupport,
};
