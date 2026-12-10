import { useState } from 'react';
import toast from 'react-hot-toast';
import { Code2, Plus, RotateCcw, UserPlus } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  FormField,
  Input,
  Modal,
  PageHeader,
} from '@/components';
import {
  CENTRALIZED_TABLE_STRUCTURES,
  INITIAL_TRIAL_TABLES,
  type TrialTableItem,
} from '@/utils/data/tableStructures/trial/tableStructuresData';

export default function TableStructuresScreen() {
  const [tables, setTables] = useState<TrialTableItem[]>(INITIAL_TRIAL_TABLES);
  const [createOpen, setCreateOpen] = useState(false);
  const [tableName, setTableName] = useState('');
  const [selectedStructureId, setSelectedStructureId] = useState(
    CENTRALIZED_TABLE_STRUCTURES[0].id,
  );
  const [customHtml, setCustomHtml] = useState(
    CENTRALIZED_TABLE_STRUCTURES[0].html,
  );

  const selectedTemplate =
    CENTRALIZED_TABLE_STRUCTURES.find((s) => s.id === selectedStructureId) ??
    CENTRALIZED_TABLE_STRUCTURES[0];

  const handleSelectTemplate = (id: string) => {
    setSelectedStructureId(id);
    const found = CENTRALIZED_TABLE_STRUCTURES.find((s) => s.id === id);
    if (found) setCustomHtml(found.html);
  };

  const handleCreateTable = () => {
    if (!tableName.trim()) {
      toast.error('Table name is required');
      return;
    }
    const nextNum = String(tables.length + 1).padStart(3, '0');
    const newTable: TrialTableItem = {
      tableName: tableName.trim(),
      tableId: `TRIAL-${nextNum}`,
      bookedUsers: [],
      capacityFilled: 0,
      capacityMax: selectedTemplate.defaultCapacity,
      tableStructureId: selectedTemplate.id,
      tableStructureHtml: customHtml.trim() || selectedTemplate.html,
    };
    setTables((prev) => [newTable, ...prev]);
    setTableName('');
    setCreateOpen(false);
    toast.success(`Created "${newTable.tableName}" (${newTable.tableId})`);
  };

  const addDummyPlayer = (tableId: string) => {
    setTables((prev) =>
      prev.map((t) => {
        if (t.tableId !== tableId) return t;
        if (t.capacityFilled >= t.capacityMax) {
          toast.error('Table is already at full capacity');
          return t;
        }
        const nextIdx = t.bookedUsers.length + 1;
        return {
          ...t,
          bookedUsers: [...t.bookedUsers, `Player ${nextIdx}`],
          capacityFilled: t.capacityFilled + 1,
        };
      }),
    );
  };

  const resetTable = (tableId: string) => {
    setTables((prev) =>
      prev.map((t) =>
        t.tableId === tableId
          ? { ...t, bookedUsers: [], capacityFilled: 0 }
          : t,
      ),
    );
    toast.success('Table bookings cleared');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Table Structures (Trial)"
        subtitle="Centralized HTML table structures — select a template when creating a table."
        actions={
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
            Create Trial Table
          </Button>
        }
      />

      {/* Centralized Structure Library */}
      <div className="space-y-3">
        <h2 className="typo-h3">Centralized Table Structure Library</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {CENTRALIZED_TABLE_STRUCTURES.map((tpl) => (
            <Card key={tpl.id} className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">{tpl.name}</p>
                  <p className="typo-caption">{tpl.description}</p>
                </div>
                <Badge tone="accent">0/{tpl.defaultCapacity}</Badge>
              </div>
              <div
                className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-muted)] text-[var(--text-primary)]"
                dangerouslySetInnerHTML={{ __html: tpl.html }}
              />
            </Card>
          ))}
        </div>
      </div>

      {/* Available Trial Tables */}
      <div className="space-y-3">
        <h2 className="typo-h3">Available Trial Tables</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {tables.map((t) => (
            <Card key={t.tableId} className="flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="typo-h3">{t.tableName}</h3>
                    <p className="typo-caption typo-mono">{t.tableId}</p>
                  </div>
                  <Badge
                    tone={
                      t.capacityFilled >= t.capacityMax
                        ? 'danger'
                        : t.capacityFilled > 0
                          ? 'primary'
                          : 'success'
                    }
                  >
                    {t.capacityFilled}/{t.capacityMax}
                  </Badge>
                </div>

                <div
                  className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-muted)] text-[var(--text-primary)]"
                  dangerouslySetInnerHTML={{ __html: t.tableStructureHtml }}
                />

                <div className="space-y-1">
                  <p className="typo-label">Booked Users ({t.bookedUsers.length})</p>
                  {t.bookedUsers.length === 0 ? (
                    <p className="typo-caption">No users booked yet</p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {t.bookedUsers.map((u, idx) => (
                        <Badge key={`${t.tableId}-u-${idx}`} tone="neutral">
                          {u}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 border-t border-[var(--border-default)] pt-3">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => addDummyPlayer(t.tableId)}
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Book 1 Seat
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => resetTable(t.tableId)}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Create Trial Table Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Trial Table"
        subtitle="Pick a centralized table structure and preview its HTML."
      >
        <div className="space-y-4">
          <FormField label="Table Name" required>
            <Input
              type="text"
              placeholder="e.g. Tournament Hall B"
              value={tableName}
              onChange={(e) => setTableName(e.target.value)}
            />
          </FormField>

          <FormField label="Centralized Table Structure">
            <select
              value={selectedStructureId}
              onChange={(e) => handleSelectTemplate(e.target.value)}
              className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm outline-none focus:border-[var(--color-primary)]"
            >
              {CENTRALIZED_TABLE_STRUCTURES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} (Capacity: {s.defaultCapacity})
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Structure HTML">
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                <Code2 className="h-3.5 w-3.5" />
                <span>Editable trial HTML</span>
              </div>
              <textarea
                rows={4}
                value={customHtml}
                onChange={(e) => setCustomHtml(e.target.value)}
                className="w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-2.5 font-mono text-xs outline-none focus:border-[var(--color-primary)]"
              />
            </div>
          </FormField>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button type="button" onClick={handleCreateTable}>
              Create Table
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
