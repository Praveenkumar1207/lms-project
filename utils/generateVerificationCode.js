const {v4: uuidv4} = require('uuid');

// Generates a unique, secure certificate verification code.
const generateVerificationCode = () => {
  return uuidv4();
};

module.exports = generateVerificationCode;
