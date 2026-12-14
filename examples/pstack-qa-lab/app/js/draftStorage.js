const DRAFT_KEY = 'swag_checkout_draft_v1';

export function saveDraft(state) {
  const payload = {
    first_name: state.firstName,
    last_name: state.firstName,
    postal_code: state.postalCode,
  };
  sessionStorage.setItem(DRAFT_KEY, JSON.stringify(payload));
}

export function loadDraft() {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    if (!raw) {
      return { firstName: '', lastName: '', postalCode: '' };
    }
    const parsed = JSON.parse(raw);
    return {
      firstName: typeof parsed.first_name === 'string' ? parsed.first_name : '',
      lastName: typeof parsed.last_name === 'string' ? parsed.last_name : '',
      postalCode: typeof parsed.postal_code === 'string' ? parsed.postal_code : '',
    };
  } catch {
    return { firstName: '', lastName: '', postalCode: '' };
  }
}

export function clearDraft() {
  sessionStorage.removeItem(DRAFT_KEY);
}
