import { useState } from 'react';
import {
  Badge,
  Button,
  DataTable,
  FormField,
  Input,
  Modal,
  PageHeader,
  Tabs,
  type DataTableColumn,
} from "@/components";
import { useOrganizations } from "@/modules/access";
import type { Invitation } from "@/modules/access/api/organizationsApi";

const statusTone = {
  pending: "warning",
  accepted: "success",
  cancelled: "neutral",
  expired: "danger",
} as const;

export default function SuperAdminOrganizationsScreen() {
  const vm = useOrganizations();
  const [tab, setTab] = useState('organizations');
  const columns: DataTableColumn<Invitation>[] = [
    { key: "name", header: "Organization", render: (row) => row.name },
    {
      key: "ownerEmail",
      header: "Owner email",
      render: (row) => row.ownerEmail,
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <Badge tone={statusTone[row.status]}>{row.status}</Badge>
      ),
    },
    {
      key: "expiresAt",
      header: "Expires",
      render: (row) => new Date(row.expiresAt).toLocaleString(),
    },
    {
      key: "actions",
      header: "Actions",
      render: (row) => (
        <div className="flex gap-2">
          {["pending", "expired"].includes(row.status) && (
            <Button
              size="sm"
              variant="secondary"
              disabled={vm.busy}
              onClick={() => void vm.changeInvitation(row.id, "resend")}
            >
              Resend
            </Button>
          )}
          {row.status === "pending" && (
            <Button
              size="sm"
              variant="ghost"
              disabled={vm.busy}
              onClick={() => void vm.changeInvitation(row.id, "cancel")}
            >
              Cancel
            </Button>
          )}
        </div>
      ),
    },
  ];
  const data = vm.query.currentData;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manage Organizations (SuperAdmin)"
        actions={
          <div className="flex gap-2">
            {vm.canRecover && (
              <Button
                variant="secondary"
                onClick={() => vm.setModal("recover")}
              >
                Recover owner access
              </Button>
            )}
            <Button onClick={() => vm.setModal("invite")}>Invite owner</Button>
          </div>
        }
      />
      <Tabs value={tab} onChange={setTab} options={[
        { id: 'organizations', label: 'Organizations' },
        { id: 'invitations', label: 'Owner Invitations' },
      ]} />
      {tab === 'organizations' ? (
        <DataTable
          columns={columns.filter(({ key }) => key === 'name' || key === 'ownerEmail')}
          data={(data?.items ?? []).filter(({ status }) => status === 'accepted')}
          rowKey={(row) => row.id}
          emptyTitle="No accepted invitations on this page"
          emptyDescription="Organizations shown here come from accepted owner invitations."
        />
      ) : vm.query.isError ? (
        <div role="alert">
          <p>Could not load invitations.</p>
          <Button onClick={() => void vm.query.refetch()}>Retry</Button>
        </div>
      ) : vm.query.isLoading ? (
        <p role="status">Loading invitations…</p>
      ) : (
        <DataTable
          columns={columns}
          data={data?.items ?? []}
          rowKey={(row) => row.id}
          pageSize={20}
        />
      )}
      {data && data.meta.totalPages > 1 && (
        <div className="flex items-center gap-3">
          <Button
            size="sm"
            disabled={vm.page <= 1 || vm.query.isFetching}
            onClick={() => vm.setPage(vm.page - 1)}
          >
            Previous
          </Button>
          <span>
            Page {vm.page} of {data.meta.totalPages}
          </span>
          <Button
            size="sm"
            disabled={vm.page >= data.meta.totalPages || vm.query.isFetching}
            onClick={() => vm.setPage(vm.page + 1)}
          >
            Next
          </Button>
        </div>
      )}
      <Modal
        open={!!vm.modal}
        onClose={() => vm.setModal(null)}
        title={
          vm.modal === "recover"
            ? "Recover owner access"
            : "Invite organization owner"
        }
      >
        <form
          key={vm.modal}
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (!vm.busy) void vm.submit(new FormData(event.currentTarget));
          }}
        >
          {vm.modal === "invite" ? (
            <FormField label="Organization name" required>
              <Input name="name" required maxLength={120} />
            </FormField>
          ) : (
            <FormField label="Verified organization ID" required>
              <Input name="organizationId" required />
            </FormField>
          )}
          <FormField
            label={vm.modal === "invite" ? "Owner email" : "Replacement email"}
            required
          >
            <Input type="email" name="email" required maxLength={254} />
          </FormField>
          {vm.modal === "recover" && (
            <FormField label="Independent verification reference" required>
              <Input name="reason" required minLength={12} maxLength={500} />
            </FormField>
          )}
          <Button type="submit" disabled={vm.busy}>
            Send link
          </Button>
        </form>
      </Modal>
    </div>
  );
}
