import { useState } from 'react';
import toast from 'react-hot-toast';
import { Edit2, Plus } from 'lucide-react';
import {
  Badge,
  Button,
  DataTable,
  FormField,
  Input,
  Modal,
  PageHeader,
  type DataTableColumn,
} from '@/components';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import {
  addGameFormat,
  toggleGameFormat,
  updateGameFormat,
} from '@/modules/games/store/gamesSlice';
import type { GameFormatConfig } from '@/utils/data/games/config/gamesData';

export default function GameConfigScreen() {
  const dispatch = useAppDispatch();
  const formats = useAppSelector((state) => state.games.formats);

  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [seatsPerTable, setSeatsPerTable] = useState('4');
  const [description, setDescription] = useState('');

  const openCreate = () => {
    setModalMode('create');
    setEditingId(null);
    setName('');
    setCode('');
    setSeatsPerTable('4');
    setDescription('');
  };

  const openEdit = (fmt: GameFormatConfig) => {
    setModalMode('edit');
    setEditingId(fmt.id);
    setName(fmt.name);
    setCode(fmt.code);
    setSeatsPerTable(String(fmt.seatsPerTable));
    setDescription(fmt.description);
  };

  const handleSave = () => {
    if (!name.trim() || !code.trim()) {
      toast.error('Format name and code are required');
      return;
    }
    if (modalMode === 'create') {
      dispatch(
        addGameFormat({
          name,
          code,
          seatsPerTable: Number(seatsPerTable) || 4,
          description,
        }),
      );
      toast.success(`Game format "${name}" added`);
    } else if (editingId) {
      dispatch(
        updateGameFormat({
          id: editingId,
          name,
          code,
          seatsPerTable: Number(seatsPerTable) || 4,
          description,
        }),
      );
      toast.success(`Game format "${name}" updated`);
    }
    setModalMode(null);
  };

  const columns: DataTableColumn<GameFormatConfig>[] = [
    {
      key: 'name',
      header: 'Game Format',
      sortValue: (f) => f.name,
      render: (f) => (
        <div>
          <p className="font-medium">{f.name}</p>
          <p className="typo-caption">{f.description}</p>
        </div>
      ),
    },
    {
      key: 'code',
      header: 'Code',
      render: (f) => <Badge tone="accent">{f.code}</Badge>,
    },
    {
      key: 'seats',
      header: 'Seats / Table',
      render: (f) => `${f.seatsPerTable} Seats`,
    },
    {
      key: 'status',
      header: 'Status',
      render: (f) => (
        <Badge tone={f.isActive ? 'success' : 'danger'}>
          {f.isActive ? 'Active' : 'Disabled'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (f) => (
        <div className="flex items-center gap-2">
          <Button size="sm" variant="secondary" onClick={() => openEdit(f)}>
            <Edit2 className="h-3.5 w-3.5" />
            Edit
          </Button>
          <Button
            size="sm"
            variant={f.isActive ? 'danger' : 'primary'}
            onClick={() => {
              dispatch(toggleGameFormat(f.id));
              toast.success(f.isActive ? 'Format disabled' : 'Format enabled');
            }}
          >
            {f.isActive ? 'Disable' : 'Enable'}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Game Config"
        subtitle="Configure available Mahjong game formats and table seat rules."
        actions={
          <Button size="sm" onClick={openCreate}>
            <Plus className="h-3.5 w-3.5" />
            Add Format
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={formats}
        rowKey={(f) => f.id}
        searchPlaceholder="Search game format..."
        searchKeys={['name', 'code', 'description']}
      />

      <Modal
        open={modalMode !== null}
        onClose={() => setModalMode(null)}
        title={modalMode === 'create' ? 'Add Game Format' : 'Edit Game Format'}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField label="Format Name" required>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Riichi"
              />
            </FormField>
            <FormField label="Short Code" required>
              <Input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. RCH"
              />
            </FormField>
          </div>
          <FormField label="Seats Per Table">
            <Input
              type="number"
              value={seatsPerTable}
              onChange={(e) => setSeatsPerTable(e.target.value)}
            />
          </FormField>
          <FormField label="Description">
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief rules summary"
            />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalMode(null)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save Format</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
