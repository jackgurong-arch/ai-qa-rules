export function validateCheckoutState(state) {
  if (!state.firstName.trim()) {
    return 'Error: First Name is required';
  }
  if (!state.lastName.trim()) {
    return 'Error: Last Name is required';
  }
  if (!state.postalCode.trim()) {
    return 'Error: Postal Code is required';
  }
  return '';
}
