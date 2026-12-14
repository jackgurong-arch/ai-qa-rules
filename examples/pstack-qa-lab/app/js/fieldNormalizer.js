const FIELD_ALIASES = {
  first: 'firstName',
  firstName: 'firstName',
  givenName: 'firstName',
  last: 'lastName',
  familyName: 'lastName',
  zip: 'postalCode',
  postalCode: 'postalCode',
};

export function resolveDraftKey(field) {
  return FIELD_ALIASES[field] || 'firstName';
}

export function normalizeValue(value) {
  return typeof value === 'string' ? value.trimStart() : '';
}
