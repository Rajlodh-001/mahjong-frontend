import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Building2 } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { Button, Dropdown, FormField, Input, Modal } from "@/components";
import { selectOrganization, selectStore } from "./sessionSlice";
import { can, tenantApi } from "./tenantApi";

export function TenantSwitcher() {
  const dispatch = useAppDispatch();
  const { sessionId, organizationId, storeId } = useAppSelector(
    (state) => state.session,
  );
  const scope = {
    sessionId: sessionId ?? "",
    organizationId: organizationId ?? "",
  };
  const organizations = tenantApi.useOrganizationsQuery(scope.sessionId, {
    skip: !sessionId,
  });
  const stores = tenantApi.useStoresQuery(scope, {
    skip: !sessionId || !organizationId,
  });
  const permissions = tenantApi.usePermissionsQuery(scope, {
    skip: !sessionId || !organizationId,
  });
  const [createStore, creating] = tenantApi.useCreateStoreMutation();
  const [createFor, setCreateFor] = useState<string | null>(null);

  useEffect(() => {
    const available = organizations.currentData;
    if (available && !available.some((item) => item.id === organizationId))
      dispatch(selectOrganization(available[0]?.id ?? null));
  }, [dispatch, organizationId, organizations.currentData]);

  useEffect(() => {
    const available = stores.currentData;
    if (
      organizationId &&
      available &&
      !available.some((item) => item.id === storeId)
    )
      dispatch(
        selectStore({ organizationId, storeId: available[0]?.id ?? null }),
      );
  }, [dispatch, organizationId, storeId, stores.currentData]);

  const canCreate =
    !!organizationId &&
    can(permissions.currentData?.permissions ?? [], "create", "Store");

  const activeOrg = organizations.currentData?.find(
    (item) => item.id === organizationId,
  );
  const orgLabel =
    activeOrg?.name ??
    (organizations.isError
      ? "Organizations unavailable"
      : organizations.currentData
        ? "No organizations"
        : "Loading organizations…");

  const storeOptions = (stores.currentData ?? []).map(({ id, name }) => ({
    label: name,
    value: id,
  }));
  const storePlaceholder = !organizationId
    ? "Select organization"
    : stores.isError
      ? "Stores unavailable"
      : stores.currentData
        ? "No stores"
        : "Loading stores…";

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <div
        aria-label="Organization"
        className="flex h-8 max-w-52 items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-card)] px-2.5 text-xs font-medium text-[var(--text-primary)]"
      >
        <Building2 className="h-3.5 w-3.5 shrink-0 text-[var(--icon-accent)]" />
        <span className="truncate">{orgLabel}</span>
      </div>
      <Dropdown
        ariaLabel="Store"
        size="sm"
        options={storeOptions}
        value={storeId ?? ""}
        placeholder={storePlaceholder}
        disabled={!stores.currentData?.length}
        onChange={(value) => {
          if (organizationId)
            dispatch(
              selectStore({
                organizationId,
                storeId: value || null,
              }),
            );
        }}
      />
      {organizations.isError && (
        <Button size="sm" onClick={() => void organizations.refetch()}>
          Retry organizations
        </Button>
      )}
      {stores.isError && (
        <Button size="sm" onClick={() => void stores.refetch()}>
          Retry stores
        </Button>
      )}
      {canCreate && (
        <Button size="sm" variant="secondary" onClick={() => setCreateFor(organizationId)}>
          Create store
        </Button>
      )}
      <Modal
        open={!!createFor && createFor === organizationId && canCreate}
        title="Create store"
        onClose={() => setCreateFor(null)}
      >
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            const name = String(
              new FormData(event.currentTarget).get("name"),
            ).trim();
            if (!name || creating.isLoading || createFor !== organizationId)
              return;
            void createStore({ ...scope, name })
              .unwrap()
              .then(async ({ id }) => {
                await stores.refetch().unwrap();
                dispatch(
                  selectStore({
                    organizationId: scope.organizationId,
                    storeId: id,
                  }),
                );
                setCreateFor(null);
                toast.success("Store created");
              })
              .catch((error: { message?: string }) =>
                toast.error(error.message ?? "Store creation failed"),
              );
          }}
        >
          <FormField label="Store name" required>
            <Input required name="name" maxLength={120} />
          </FormField>
          <Button type="submit" disabled={creating.isLoading}>
            Save store
          </Button>
        </form>
      </Modal>
    </div>
  );
}
