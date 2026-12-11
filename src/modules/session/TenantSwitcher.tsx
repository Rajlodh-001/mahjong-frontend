import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { normalizeApiError } from '@/lib/http/axiosClient';
import {
  listOrganizations,
  listStores,
  signOut,
  type TenantOption,
} from './sessionApi';
import {
  selectOrganization,
  selectInitialOrganization,
  selectStore,
  signedOut,
} from './sessionSlice';

const selectClass =
  'typo-caption min-w-0 max-w-48 rounded border border-[var(--border-default)] bg-[var(--bg-surface)] px-2 py-1 text-[var(--text-primary)]';

export function TenantSwitcher() {
  const dispatch = useAppDispatch();
  const { tokens, organizationId, storeId } = useAppSelector(
    (state) => state.session,
  );
  const accessToken = tokens?.accessToken;
  const [organizations, setOrganizations] = useState<{
    token: string;
    items: TenantOption[];
  }>();
  const [stores, setStores] = useState<{
    token: string;
    organizationId: string;
    items: TenantOption[];
  }>();

  useEffect(() => {
    if (!accessToken) return;
    const controller = new AbortController();
    void listOrganizations(controller.signal)
      .then((items) => {
        if (controller.signal.aborted) return;
        setOrganizations({ token: accessToken, items });
        dispatch(
          selectInitialOrganization({
            accessToken,
            organizationId: items[0]?.id ?? null,
          }),
        );
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setOrganizations({ token: accessToken, items: [] });
        toast.error(normalizeApiError(error).message);
      });
    return () => controller.abort();
  }, [accessToken, dispatch]);

  useEffect(() => {
    if (!accessToken || !organizationId) return;
    const controller = new AbortController();
    void listStores(organizationId, controller.signal)
      .then((items) => {
        if (controller.signal.aborted) return;
        setStores({ token: accessToken, organizationId, items });
        dispatch(
          selectStore({ organizationId, storeId: items[0]?.id ?? null }),
        );
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setStores({ token: accessToken, organizationId, items: [] });
        toast.error(normalizeApiError(error).message);
      });
    return () => controller.abort();
  }, [accessToken, organizationId, dispatch]);

  if (!tokens)
    return (
      <Link className="typo-label" to="/login">
        Sign in
      </Link>
    );

  const loadedOrganizations =
    organizations?.token === accessToken ? organizations : undefined;
  const loadedStores =
    stores?.token === accessToken && stores?.organizationId === organizationId
      ? stores
      : undefined;

  function endSession() {
    if (!tokens) return;
    dispatch(signedOut());
    void signOut(tokens.refreshToken).catch((error: unknown) =>
      toast.error(normalizeApiError(error).message),
    );
  }

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <select
        aria-label="Organization"
        className={selectClass}
        disabled={!loadedOrganizations?.items.length}
        value={organizationId ?? ''}
        onChange={(event) =>
          dispatch(selectOrganization(event.target.value || null))
        }
      >
        <option value="" disabled>
          {loadedOrganizations ? 'No organizations' : 'Loading organizations…'}
        </option>
        {loadedOrganizations?.items.map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
      <select
        aria-label="Store"
        className={selectClass}
        disabled={!loadedStores?.items.length}
        value={storeId ?? ''}
        onChange={(event) => {
          if (organizationId)
            dispatch(
              selectStore({
                organizationId,
                storeId: event.target.value || null,
              }),
            );
        }}
      >
        <option value="" disabled>
          {!organizationId
            ? 'Select an organization'
            : loadedStores
              ? 'No stores'
              : 'Loading stores…'}
        </option>
        {loadedStores?.items.map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
      <button
        className="typo-caption underline"
        type="button"
        onClick={endSession}
      >
        Sign out
      </button>
    </div>
  );
}
