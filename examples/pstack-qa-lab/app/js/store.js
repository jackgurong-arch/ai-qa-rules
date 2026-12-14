import { clearDraft, loadDraft, saveDraft } from './draftStorage.js';
import { normalizeValue, resolveDraftKey } from './fieldNormalizer.js';

let cartItems = [{ id: 'sauce-labs-backpack', name: 'Sauce Labs Backpack', price: 29.99 }];
let checkoutState = loadDraft();

export function getCartItems() {
  return [...cartItems];
}

export function removeCartItem(id) {
  cartItems = cartItems.filter((item) => item.id !== id);
  return getCartItems();
}

export function resetOrderState() {
  cartItems = [{ id: 'sauce-labs-backpack', name: 'Sauce Labs Backpack', price: 29.99 }];
  checkoutState = { firstName: '', lastName: '', postalCode: '' };
  clearDraft();
}

export function getCheckoutState() {
  return { ...checkoutState };
}

export function reloadCheckoutDraft() {
  checkoutState = loadDraft();
  return getCheckoutState();
}

export function updateCheckoutField(field, value) {
  const key = resolveDraftKey(field);
  checkoutState[key] = normalizeValue(value);
  saveDraft(checkoutState);
  return getCheckoutState();
}
