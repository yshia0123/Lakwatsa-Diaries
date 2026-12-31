import type { User } from '@supabase/supabase-js';
import {
  UnsentNotesError,
  countGuestTowns,
  diary,
  importGuestTowns,
  renameDiary,
  signOut,
} from '../store/diary';
import type { Client } from '../store/cloud';
import { escapeHtml, find, get } from '../utils/dom';
import { writePage } from './parts';

type Form = 'sign-in' | 'sign-up' | 'reset';
let form: Form = 'sign-in';

export function showAccount(isOpen: () => boolean): void {
  if (diary.user && diary.client && diary.recovering) showNewPassword(diary.client, isOpen);
  else if (diary.user) void showProfile(diary.user, isOpen);
  else showForms(isOpen);
}

/** Turns an error from Supabase into something a person can act on */
function explain(error: unknown): string {
  const { code = '', message = '' } = (error ?? {}) as { code?: string; message?: string };
  const messages: Record<string, string> = {
    invalid_credentials: 'That email and password don’t match. Check both, or reset your password.',
    email_not_confirmed: 'Open the confirmation email we sent you first, then sign in.',
    user_already_exists: 'That email already has a diary. Sign in instead.',
    email_exists: 'That email already has a diary. Sign in instead.',
    email_address_not_authorized:
      'Sign-up emails aren’t set up for this site yet. Please tell the site owner.',
    email_address_invalid: 'Check the email address.',
    validation_failed: 'Check the email address.',
    weak_password: 'Pick a longer password that is harder to guess.',
    same_password: 'Pick a password you haven’t used here before.',
  };
  if (Object.hasOwn(messages, code)) return messages[code];
  if (code.includes('rate_limit')) return 'Too many tries. Wait a few minutes, then try again.';
  if (/fetch|network/i.test(message)) {
    return 'You seem to be offline. Check your connection and try again.';
  }
  return 'That didn’t work. Please try again.';
}

interface Field {
  id: string;
  label: string;
  type?: 'text' | 'email' | 'password';
  autocomplete: string;
  value?: string;
  minLength?: number;
  maxLength?: number;
}

function fieldHtml({ id, label, type = 'text', autocomplete, ...rest }: Field): string {
  const limits = [
    rest.minLength ? `minlength="${rest.minLength}"` : '',
    rest.maxLength ? `maxlength="${rest.maxLength}"` : '',
  ].join(' ');
  return `
    <label for="${id}">${label}</label>
    <input id="${id}" type="${type}" autocomplete="${autocomplete}" required
      value="${escapeHtml(rest.value)}" ${limits}>`;
}

const valueOf = (id: string): string => get<HTMLInputElement>(id).value;

/** Runs `submit` when the form is sent. It returns a message to show, or nothing. */
function onSubmit(submit: () => Promise<string | void>): void {
  const element = get<HTMLFormElement>('account-form');
  element.onsubmit = async (event) => {
    event.preventDefault();
    const button = element.querySelector('button');
    const say = (message: string) => {
      const status = find('form-status');
      if (status) status.textContent = message;
    };
    if (button) button.disabled = true;
    say('One moment…');
    try {
      say((await submit()) ?? '');
    } catch (error) {
      say(explain(error));
    }
    if (button) button.disabled = false;
  };
}

const PASSWORD_HINT = '<p class="note">At least 8 characters.</p>';
const NAME_FIELD: Field = {
  id: 'diary-name',
  label: 'Name on your diary',
  autocomplete: 'nickname',
  maxLength: 40,
};

function showNewPassword(client: Client, isOpen: () => boolean): void {
  writePage(
    'New password',
    `<form id="account-form">
      ${fieldHtml({ id: 'password', label: 'New password', type: 'password', autocomplete: 'new-password', minLength: 8 })}
      ${PASSWORD_HINT}
      <button class="btn main wide">Save new password</button>
      <p id="form-status" role="status"></p>
    </form>`,
  );
  onSubmit(async () => {
    const { error } = await client.auth.updateUser({ password: valueOf('password') });
    if (error) throw error;
    diary.recovering = false;
    if (isOpen()) showAccount(isOpen);
  });
}

async function showProfile(user: User, isOpen: () => boolean): Promise<void> {
  writePage(
    `Hi, ${diary.name}`,
    `<p class="where">${escapeHtml(user.email)}</p>
    <div id="guest"></div>
    <form id="account-form">
      ${fieldHtml({ ...NAME_FIELD, value: diary.name })}
      <button class="btn wide">Save name</button>
      <p id="form-status" role="status"></p>
    </form>
    <p>Your notes and photos are private to your account.</p>
    <button class="btn wide" id="sign-out" type="button">Sign out</button>
    <p id="sign-out-status" role="status"></p>`,
  );
  onSubmit(async () => {
    const name = valueOf('diary-name').trim();
    if (!name) return 'Type a name first.';
    await renameDiary(name);
    get('plate').textContent = `Hi, ${name}`;
    return 'Name saved.';
  });

  const signOutButton = get<HTMLButtonElement>('sign-out');
  signOutButton.onclick = async () => {
    signOutButton.disabled = true;
    try {
      await signOut();
    } catch (error) {
      signOutButton.disabled = false;
      get('sign-out-status').textContent =
        error instanceof UnsentNotesError
          ? 'Some notes haven’t been sent yet. Connect to the internet, then sign out.'
          : explain(error);
    }
  };

  const waiting = await countGuestTowns();
  const guest = find('guest');
  if (waiting && guest && isOpen() && diary.user === user) offerImport(guest, waiting);
}

/** Offers to move in what was saved on this device before signing in */
function offerImport(guest: HTMLElement, count: number): void {
  guest.innerHTML = `
    <div class="slip">
      <p><b>This device has ${count} ${count === 1 ? 'town' : 'towns'} saved from before you signed in.</b></p>
      <p>Only add them if they’re yours.</p>
      <button class="btn main wide" id="import" type="button">Add them to my account</button>
      <p id="import-status" role="status"></p>
    </div>`;
  const button = get<HTMLButtonElement>('import');
  const status = get('import-status');
  button.onclick = async () => {
    button.disabled = true;
    status.textContent = 'Adding…';
    try {
      const kept = await importGuestTowns();
      const leftover = kept
        ? ` ${kept} stayed on this device because your account already had something there.`
        : '';
      guest.innerHTML = `<p role="status">Added to your account.${leftover}</p>`;
    } catch {
      button.disabled = false;
      status.textContent = 'Not everything was added. Check your connection and try again.';
    }
  };
}

const FORMS: Record<
  Form,
  { title: string; intro: string; button: string; links: [Form, string][] }
> = {
  'sign-in': {
    title: 'Sign in',
    intro: 'Open your diary on any phone.',
    button: 'Sign in',
    links: [
      ['sign-up', 'New here? Create a diary'],
      ['reset', 'Forgot your password?'],
    ],
  },
  'sign-up': {
    title: 'Start your diary',
    intro: 'Make your own diary with your trips, notes and photos.',
    button: 'Create my diary',
    links: [['sign-in', 'I already have a diary']],
  },
  reset: {
    title: 'Reset password',
    intro: 'We’ll email you a link to set a new one.',
    button: 'Email me the link',
    links: [
      ['sign-up', 'New here? Create a diary'],
      ['sign-in', 'I already have a diary'],
    ],
  },
};

function showForms(isOpen: () => boolean): void {
  const { client } = diary;
  const { title, intro, button, links } = FORMS[form];
  const signingUp = form === 'sign-up';
  const reason = diary.offline
    ? 'Accounts could not be reached. Check your connection and reload the page.'
    : 'Preview only: accounts aren’t connected yet, so this form is switched off. You can still stamp towns and add photos on this device.';
  const password = fieldHtml({
    id: 'password',
    label: 'Password',
    type: 'password',
    autocomplete: signingUp ? 'new-password' : 'current-password',
    minLength: signingUp ? 8 : undefined,
  });

  writePage(
    title,
    `<p class="where">${intro}</p>
    ${client ? '' : `<p class="slip">${reason}</p>`}
    <form id="account-form">
      <fieldset ${client ? '' : 'disabled'}>
        ${signingUp ? fieldHtml(NAME_FIELD) : ''}
        ${fieldHtml({ id: 'email', label: 'Email', type: 'email', autocomplete: 'email' })}
        ${form === 'reset' ? '' : password}
        ${signingUp ? PASSWORD_HINT : ''}
        <button class="btn main wide">${button}</button>
      </fieldset>
      <p id="form-status" role="status"></p>
    </form>
    <div class="swap">
      ${links.map(([to, text]) => `<button type="button" data-form="${to}">${text}</button>`).join('')}
    </div>`,
  );

  get('page')
    .querySelectorAll<HTMLButtonElement>('[data-form]')
    .forEach((link) => {
      link.onclick = () => {
        form = link.dataset.form as Form;
        showForms(isOpen);
      };
    });
  if (client) onSubmit(() => submitForm(client));
}

async function submitForm(client: Client): Promise<string | void> {
  const email = valueOf('email').trim();
  const returnTo = location.origin + location.pathname;

  if (form === 'reset') {
    const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo: returnTo });
    if (error) throw error;
    return 'If that email has a diary, a reset link is on its way. Open it on this device.';
  }
  const password = valueOf('password');
  if (form === 'sign-up') {
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: valueOf('diary-name').trim() },
        emailRedirectTo: returnTo,
      },
    });
    if (error) throw error;
    return data.session ? undefined : 'Almost there. Open the link we emailed you to finish.';
  }
  // Signing in reloads the diary, which redraws this page
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw error;
}
