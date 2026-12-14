const ALLOWED_WORK_TYPES = ['Remote', 'Hybrid', 'On-site'];

function validateInternshipInput(payload, isPartial = false) {
  const errors = [];

  const requiredFields = [
    'title',
    'company',
    'domain',
    'work_type',
    'location',
    'stipend',
    'duration',
    'skills',
    'description'
  ];

  if (!isPartial) {
    for (const field of requiredFields) {
      if (payload[field] === undefined || payload[field] === null || payload[field] === '') {
        errors.push({ field, message: `${field} is required` });
      }
    }
  }

  const stringFields = ['title', 'company', 'domain', 'location', 'stipend', 'duration', 'description'];
  for (const field of stringFields) {
    if (payload[field] !== undefined) {
      if (typeof payload[field] !== 'string' || payload[field].trim().length < 2) {
        errors.push({ field, message: `${field} must be a non-empty string with at least 2 characters` });
      }
    }
  }

  if (payload.work_type !== undefined) {
    if (!ALLOWED_WORK_TYPES.includes(payload.work_type)) {
      errors.push({
        field: 'work_type',
        message: `work_type must be one of: ${ALLOWED_WORK_TYPES.join(', ')}`
      });
    }
  }

  if (payload.skills !== undefined) {
    if (!Array.isArray(payload.skills) || payload.skills.length === 0 || !payload.skills.every(s => typeof s === 'string' && s.trim().length > 0)) {
      errors.push({
        field: 'skills',
        message: 'skills must be a non-empty array of strings'
      });
    }
  }

  return errors;
}

module.exports = { validateInternshipInput, ALLOWED_WORK_TYPES };
