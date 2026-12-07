import type { T } from './i18n';

type Control = HTMLInputElement | HTMLTextAreaElement;

function message(control: Control, t: T) {
  if (control.type === 'checkbox') return t('Please tick this box');
  if (control.validity.valueMissing) return t('Please fill this in');
  if (control.type === 'email') return t('Enter a valid email address');
  if (control.name === 'pincode') return t('Enter a 6 digit pincode');
  if (control.name === 'phone') return t('Enter a valid mobile number');
  return t('Please check this field');
}

/** Marks wrong fields under their own box (instead of the browser's pop-up) and moves to the first one. */
export function validateForm(form: HTMLFormElement, t: T): boolean {
  let first: Control | null = null;
  for (const control of Array.from(form.elements) as Control[]) {
    const label = control.willValidate ? control.closest('label') : null;
    if (!label) continue;
    const valid = control.validity.valid;
    label.classList.toggle('invalid', !valid);
    if (valid) delete label.dataset.error;
    else {
      label.dataset.error = message(control, t);
      first ??= control;
    }
  }
  first?.focus();
  return !first;
}

/** Used as the form's onInput / onChange: the mark goes as soon as the visitor edits the field. */
export function clearError(event: React.FormEvent) {
  (event.target as HTMLElement).closest('label')?.classList.remove('invalid');
}
