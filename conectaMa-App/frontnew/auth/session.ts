import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Session } from '../api/auth';

const SESSION_KEY = 'conectama.auth.session.v1';

export async function loadStoredSession(): Promise<Session | null> {
  try {
    const raw = await AsyncStorage.getItem(SESSION_KEY);
    if (!raw) return null;

    const session = JSON.parse(raw) as Session;
    if (!session?.access_token || !session?.refresh_token || !session?.user) {
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export async function saveStoredSession(session: Session): Promise<void> {
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export async function clearStoredSession(): Promise<void> {
  await AsyncStorage.removeItem(SESSION_KEY);
}
