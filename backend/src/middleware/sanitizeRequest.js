/**
 * Strip MongoDB operator keys (starting with '$' or containing '.') recursively
 * from req.body, req.query, and req.params to prevent NoSQL operator injection.
 */
function stripUnsafeKeys(value) {
  if (Array.isArray(value)) {
    return value.map(stripUnsafeKeys);
  }
  if (value && typeof value === 'object') {
    for (const key of Object.keys(value)) {
      if (key.startsWith('$') || key.includes('.')) {
        delete value[key];
      } else {
        value[key] = stripUnsafeKeys(value[key]);
      }
    }
  }
  return value;
}

export function sanitizeRequest(req, _res, next) {
  if (req.body && typeof req.body === 'object') stripUnsafeKeys(req.body);
  if (req.query && typeof req.query === 'object') stripUnsafeKeys(req.query);
  if (req.params && typeof req.params === 'object') stripUnsafeKeys(req.params);
  next();
}
