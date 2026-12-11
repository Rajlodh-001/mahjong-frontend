import axios, { type AxiosError } from 'axios';
import { store } from '@/app/store';

declare module 'axios' {
  interface AxiosRequestConfig {
    tenantScope?: 'none' | 'organization' | 'store';
  }
}

const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api/v1';

export interface ApiError {
  statusCode: number;
  message: string;
  requestId?: string;
}

export const axiosClient = axios.create({
  baseURL: apiUrl,
  timeout: 15_000,
  headers: {
    'Content-Type': 'application/json',
  },
});

function defaultTenantScope(path: string, audience: string | null) {
  if (path === '/organizations' || path === '/auth/me') return 'none';
  if (
    path === '/stores' ||
    path === '/me/bookings' ||
    path === '/me/memberships' ||
    path === '/me/profile' ||
    path === '/organization' ||
    path.startsWith('/organization/') ||
    (path === '/me/permissions' && audience === 'customer')
  )
    return 'organization';
  return 'store';
}

axiosClient.interceptors.request.use(
  (config) => {
    const api = new URL(apiUrl, globalThis.location?.origin);
    const target = new URL(
      axiosClient.getUri(config),
      globalThis.location?.href,
    );
    const prefix = api.pathname.replace(/\/$/, '');
    if (
      target.origin !== api.origin ||
      !(target.pathname === prefix || target.pathname.startsWith(`${prefix}/`))
    )
      return config;

    const path = target.pathname.slice(prefix.length).replace(/\/$/, '');
    if (path.startsWith('/auth/') && path !== '/auth/me') return config;

    const { tokens, organizationId, storeId } = store.getState().session;
    if (tokens)
      config.headers.set(
        'Authorization',
        `Bearer ${tokens.accessToken}`,
        false,
      );
    const tenantScope =
      config.tenantScope ??
      defaultTenantScope(path, target.searchParams.get('audience'));
    if (tenantScope !== 'none' && organizationId)
      config.headers.set('X-Organization-Id', organizationId, false);
    if (tenantScope === 'store' && organizationId && storeId)
      config.headers.set('X-Store-Id', storeId, false);
    return config;
  },
  undefined,
  { synchronous: true },
);

export function normalizeApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const axiosErr = error as AxiosError<{
      message?: string | string[];
      requestId?: string;
      statusCode?: number;
    }>;
    const statusCode = axiosErr.response?.status ?? 0;
    const rawMessage = axiosErr.response?.data?.message;
    const message = Array.isArray(rawMessage)
      ? rawMessage.join(', ')
      : rawMessage || axiosErr.message || 'An unexpected error occurred';

    return {
      statusCode,
      message,
      requestId: axiosErr.response?.data?.requestId,
    };
  }

  return {
    statusCode: 0,
    message: error instanceof Error ? error.message : 'Unexpected error',
  };
}
