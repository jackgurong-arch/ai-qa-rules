import {
  getCartItems,
  getCheckoutState,
  reloadCheckoutDraft,
  removeCartItem,
  resetOrderState,
  updateCheckoutField,
} from './store.js';
import { validateCheckoutState } from './validator.js';

const panels = {
  cart: document.querySelector('[data-test="cart-panel"]'),
  info: document.querySelector('[data-test="checkout-info-panel"]'),
  overview: document.querySelector('[data-test="overview-panel"]'),
  complete: document.querySelector('[data-test="complete-panel"]'),
};

const cartBadgeContainer = document.querySelector('.cart-pill');
const cartItemEl = document.querySelector('[data-test="cart-item"]');
const emptyCartNote = document.querySelector('[data-test="empty-cart-note"]');
const removeBtn = document.querySelector('[data-test="remove-sauce-labs-backpack"]');
const checkoutBtn = document.querySelector('[data-test="checkout"]');
const cancelCheckoutBtn = document.querySelector('[data-test="cancel-checkout"]');
const continueBtn = document.querySelector('[data-test="continue"]');
const backToInfoBtn = document.querySelector('[data-test="back-to-info"]');
const finishBtn = document.querySelector('[data-test="finish"]');
const backHomeBtn = document.querySelector('[data-test="back-home"]');

const firstNameInput = document.querySelector('[data-test="firstName"]');
const lastNameInput = document.querySelector('[data-test="lastName"]');
const postalCodeInput = document.querySelector('[data-test="postalCode"]');
const errorBanner = document.querySelector('[data-test="error"]');

const summaryRecipient = document.querySelector('[data-test="summary-recipient"]');
const summaryPostal = document.querySelector('[data-test="summary-postal"]');
const summaryTotal = document.querySelector('[data-test="summary-total"]');
const completeRecipient = document.querySelector('[data-test="complete-recipient"]');

function showPanel(activeKey) {
  for (const [key, el] of Object.entries(panels)) {
    el.classList.toggle('hidden', key !== activeKey);
  }
}

function renderCart() {
  const items = getCartItems();
  const existingBadge = document.querySelector('[data-test="shopping-cart-badge"]');

  if (items.length > 0) {
    if (!existingBadge) {
      const badge = document.createElement('span');
      badge.className = 'cart-badge';
      badge.setAttribute('data-test', 'shopping-cart-badge');
      badge.textContent = String(items.length);
      cartBadgeContainer.appendChild(badge);
    } else {
      existingBadge.textContent = String(items.length);
    }
    cartItemEl.classList.remove('hidden');
    emptyCartNote.classList.add('hidden');
    checkoutBtn.disabled = false;
  } else {
    if (existingBadge) {
      existingBadge.remove();
    }
    cartItemEl.classList.add('hidden');
    emptyCartNote.classList.remove('hidden');
    checkoutBtn.disabled = true;
  }
}

function syncPersistedFields() {
  const state = getCheckoutState();
  firstNameInput.value = state.firstName;
  postalCodeInput.value = state.postalCode;
}

function hydrateInputsFromDraft() {
  const state = getCheckoutState();
  firstNameInput.value = state.firstName;
  lastNameInput.value = state.lastName;
  postalCodeInput.value = state.postalCode;
}

function renderOverview() {
  const state = getCheckoutState();
  const items = getCartItems();
  const total = items.reduce((sum, item) => sum + item.price, 0);

  summaryRecipient.textContent = `${state.firstName} ${state.lastName}`.trim();
  summaryPostal.textContent = state.postalCode;
  summaryTotal.textContent = `$${total.toFixed(2)}`;
}

removeBtn.addEventListener('click', () => {
  removeCartItem('sauce-labs-backpack');
  renderCart();
});

checkoutBtn.addEventListener('click', () => {
  errorBanner.classList.add('hidden');
  errorBanner.textContent = '';
  hydrateInputsFromDraft();
  showPanel('info');
});

cancelCheckoutBtn.addEventListener('click', () => {
  showPanel('cart');
});

firstNameInput.addEventListener('input', (event) => {
  updateCheckoutField('firstName', event.target.value);
  syncPersistedFields();
});

lastNameInput.addEventListener('input', (event) => {
  updateCheckoutField('lastName', event.target.value);
  syncPersistedFields();
});

postalCodeInput.addEventListener('input', (event) => {
  updateCheckoutField('postalCode', event.target.value);
  syncPersistedFields();
});

continueBtn.addEventListener('click', () => {
  const errorMsg = validateCheckoutState(getCheckoutState());
  if (errorMsg) {
    errorBanner.textContent = errorMsg;
    errorBanner.classList.remove('hidden');
    return;
  }
  errorBanner.classList.add('hidden');
  errorBanner.textContent = '';
  renderOverview();
  showPanel('overview');
});

backToInfoBtn.addEventListener('click', () => {
  reloadCheckoutDraft();
  hydrateInputsFromDraft();
  showPanel('info');
});

finishBtn.addEventListener('click', () => {
  const state = getCheckoutState();
  completeRecipient.textContent = `${state.firstName} ${state.lastName}`.trim();
  showPanel('complete');
});

backHomeBtn.addEventListener('click', () => {
  resetOrderState();
  hydrateInputsFromDraft();
  renderCart();
  showPanel('cart');
});

renderCart();
hydrateInputsFromDraft();
