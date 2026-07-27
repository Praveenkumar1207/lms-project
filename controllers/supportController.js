const supportService = require('../services/supportService');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

const contactSupport = asyncHandler(async (req, res) => {
  const supportData = {
    ...req.body,
    email: req.user.email,
  };
  const result = await supportService.contactSupport(supportData);
  return ApiResponse.success(
    res,
    result,
    'Support request successfully submitted. We will contact you shortly.',
    201,
  );
});

module.exports = {
  contactSupport,
};
