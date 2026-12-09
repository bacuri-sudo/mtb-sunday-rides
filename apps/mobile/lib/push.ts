import type { Language } from '@/components/I18nContext';

export type PushStatus =
  | 'loading'
  | 'unsupported'
  | 'unconfigured'
  | 'ios-install-required'
  | 'denied'
  | 'subscribed'
  | 'unsubscribed';

export async function getPushStatus(): Promise<PushStatus> {
  return 'unsupported';
}

export async function subscribeToPush(_lang: Language): Promise<PushStatus> {
  return 'unsupported';
}

export async function unsubscribeFromPush(): Promise<PushStatus> {
  return 'unsupported';
}

export async function syncPushLanguage(_lang: Language): Promise<void> {}
