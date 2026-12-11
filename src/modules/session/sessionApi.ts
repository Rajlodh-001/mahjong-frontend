import { axiosClient } from '@/lib/http/axiosClient';
import type { SessionTokens } from './sessionSlice';

export interface TenantOption {
  id: string;
  name: string;
}

type Envelope<T> = { success: true; data: T };
type TenantPage = { items: TenantOption[]; meta: { totalPages: number } };

export async function signIn(email: string, password: string) {
  const response = await axiosClient.post<Envelope<SessionTokens>>(
    '/auth/login',
    { email, password },
  );
  return response.data.data;
}

export async function signOut(refreshToken: string) {
  await axiosClient.post('/auth/logout', { refreshToken });
}

async function listTenants(
  path: '/organizations' | '/stores',
  signal: AbortSignal,
  organizationId?: string,
) {
  const options: TenantOption[] = [];
  let page = 1;
  while (!signal.aborted) {
    const response = await axiosClient.get<Envelope<TenantPage>>(path, {
      signal,
      headers: organizationId
        ? { 'X-Organization-Id': organizationId }
        : undefined,
      params: { page, limit: 100 },
    });
    const { items, meta } = response.data.data;
    options.push(...items);
    if (page >= meta.totalPages) break;
    page += 1;
  }
  return options;
}

export function listOrganizations(signal: AbortSignal) {
  return listTenants('/organizations', signal);
}

export function listStores(organizationId: string, signal: AbortSignal) {
  return listTenants('/stores', signal, organizationId);
}
