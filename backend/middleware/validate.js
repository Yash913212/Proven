const { URL } = require('url');

function validate(schema) {
  return (req, res, next) => {
    const errors = [];
    const source = req.method === 'GET' ? req.query : req.body;

    for (const [field, rules] of Object.entries(schema)) {
      const value = source[field];

      if (rules.required && (!value || (typeof value === 'string' && !value.trim()))) {
        errors.push(`${field} is required`);
        continue;
      }

      if (!value && !rules.required) continue;

      if (rules.type === 'string' && typeof value !== 'string') {
        errors.push(`${field} must be a string`);
      }

      if (rules.minLength && value.length < rules.minLength) {
        errors.push(`${field} must be at least ${rules.minLength} characters`);
      }

      if (rules.maxLength && value.length > rules.maxLength) {
        errors.push(`${field} must be at most ${rules.maxLength} characters`);
      }

      if (rules.enum && !rules.enum.includes(value)) {
        errors.push(`${field} must be one of: ${rules.enum.join(', ')}`);
      }

      if (rules.pattern && !rules.pattern.test(value)) {
        errors.push(`${field} format is invalid`);
      }
    }

    if (errors.length) {
      return res.status(400).json({ message: errors.join('; ') });
    }

    next();
  };
}

module.exports = { validate };
