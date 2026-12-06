import Constants from 'expo-constants';
import { Platform } from 'react-native';

const API_SUFFIX = '/api/v1';
const DEFAULT_API_PORT = 8000;

function stripTrailingSlash(value: string): string {
  return value.replace(/\/+$/, '');
}

function normalizeExplicitUrl(value: string): string {
  const base = stripTrailingSlash(value.trim());
  return base.endsWith(API_SUFFIX) ? base : `${base}${API_SUFFIX}`;
}

/**
 * En desarrollo Expo expone la IP del Metro bundler en `hostUri`. La usamos
 * para que un celular físico o un emulador apunten al backend de la PC sin
 * tener que editar una IP a mano. Si hace falta, se puede forzar con
 * `EXPO_PUBLIC_API_URL`.
 */
function getDevelopmentHost(): string | null {
  const constants = Constants as unknown as {
    expoConfig?: { hostUri?: string };
    expoGoConfig?: { debuggerHost?: string };
    manifest?: { debuggerHost?: string };
  };

  const hostUri =
    constants.expoConfig?.hostUri ??
    constants.expoGoConfig?.debuggerHost ??
    constants.manifest?.debuggerHost;

  if (!hostUri) return null;

  const withoutScheme = hostUri.replace(/^[a-z]+:\/\//i, '');
  const host = withoutScheme.split(':')[0]?.trim();
  return host || null;
}

export function getApiBaseUrl(): string {
  const explicit = process.env.EXPO_PUBLIC_API_URL;
  if (explicit?.trim()) return normalizeExplicitUrl(explicit);

  if (Platform.OS === 'web') {
    const webHost =
      typeof window !== 'undefined' ? window.location?.hostname : '';
    if (webHost && webHost !== 'localhost' && webHost !== '127.0.0.1') {
      return `http://${webHost}:${DEFAULT_API_PORT}${API_SUFFIX}`;
    }
    return `http://localhost:${DEFAULT_API_PORT}${API_SUFFIX}`;
  }

  const developmentHost = getDevelopmentHost();
  if (
    developmentHost &&
    developmentHost !== 'localhost' &&
    developmentHost !== '127.0.0.1'
  ) {
    return `http://${developmentHost}:${DEFAULT_API_PORT}${API_SUFFIX}`;
  }

  // El emulador de Android no ve `localhost` de la PC; 10.0.2.2 es el host.
  if (Platform.OS === 'android') {
    return `http://10.0.2.2:${DEFAULT_API_PORT}${API_SUFFIX}`;
  }

  return `http://localhost:${DEFAULT_API_PORT}${API_SUFFIX}`;
}

export const API_BASE_URL = getApiBaseUrl();

export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(
    message: string,
    options: { status?: number; code?: string; details?: unknown } = {}
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = options.status ?? 0;
    this.code = options.code ?? 'unknown_error';
    this.details = options.details;
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  accessToken?: string | null;
  signal?: AbortSignal;
};

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${API_BASE_URL}${normalizedPath}`;

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (options.accessToken) {
    headers.Authorization = `Bearer ${options.accessToken}`;
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method: options.method ?? 'GET',
      headers,
      body:
        options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: options.signal,
    });
  } catch (error) {
    throw new ApiError(
      `No se pudo conectar con el backend en ${API_BASE_URL}. ` +
        'Verifica que el servidor esté corriendo y que el dispositivo esté en la misma red.',
      { code: 'network_error', details: error }
    );
  }

  const raw = await response.text();
  let payload: unknown = null;
  if (raw) {
    try {
      payload = JSON.parse(raw);
    } catch {
      payload = raw;
    }
  }

  if (!response.ok) {
    const error =
      payload && typeof payload === 'object'
        ? (payload as { error?: { code?: string; message?: string; details?: unknown } })
            .error
        : null;

    throw new ApiError(
      error?.message ?? `El servidor respondió con estado ${response.status}.`,
      {
        status: response.status,
        code: error?.code ?? 'http_error',
        details: error?.details,
      }
    );
  }

  return payload as T;
}
