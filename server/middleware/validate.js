const ApiError = require('../utils/ApiError');

// Tiny request-body validator.
// rules: { field: { required, type: 'string'|'number', email, min, enum } }
const validate = (rules) => (req, res, next) => {
  const errors = [];
  for (const [field, rule] of Object.entries(rules)) {
    const value = req.body[field];
    const empty = value === undefined || value === null || value === '';
    if (empty) {
      if (rule.required) errors.push({ field, message: `${field} is required` });
      continue;
    }
    if (rule.type && typeof value !== rule.type) errors.push({ field, message: `${field} must be a ${rule.type}` });
    else if (rule.email && !/^\S+@\S+\.\S+$/.test(value)) errors.push({ field, message: 'Invalid email address' });
    else if (rule.min && String(value).length < rule.min) errors.push({ field, message: `${field} must be at least ${rule.min} characters` });
    else if (rule.enum && !rule.enum.includes(value)) errors.push({ field, message: `${field} must be one of: ${rule.enum.join(', ')}` });
  }
  if (errors.length) return next(new ApiError(400, 'Validation failed', errors));
  next();
};

module.exports = validate;
