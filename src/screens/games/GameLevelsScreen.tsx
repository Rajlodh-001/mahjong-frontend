import { useState } from 'react';
import toast from 'react-hot-toast';
import { Edit2, Plus } from 'lucide-react';
import {
  Badge,
  Button,
  DataTable,
  Dropdown,
  FormField,
  Input,
  Modal,
  PageHeader,
  type DataTableBadgeTone,
  type DataTableColumn,
} from '@/components';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import {
  addGameLevel,
  toggleGameLevel,
  updateGameLevel,
} from '@/modules/games/store/gamesSlice';
import type { GameLevelConfig } from '@/utils/data/games/config/gamesData';

export default function GameLevelsScreen() {
  const dispatch = useAppDispatch();
  const levels = useAppSelector((state) => state.games.levels);

  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [badgeTone, setBadgeTone] = useState<DataTableBadgeTone>('success');

  const openCreate = () => {
    setModalMode('create');
    setEditingId(null);
    setName('');
    setDescription('');
    setBadgeTone('success');
  };

  const openEdit = (lvl: GameLevelConfig) => {
    setModalMode('edit');
    setEditingId(lvl.id);
    setName(lvl.name);
    setDescription(lvl.description);
    setBadgeTone(lvl.badgeTone);
  };

  const handleSave = () => {
    if (!name.trim()) {
      toast.error('Level name is required');
      return;
    }
    if (modalMode === 'create') {
      dispatch(addGameLevel({ name, description, badgeTone }));
      toast.success(`Level "${name}" added`);
    } else if (editingId) {
      dispatch(updateGameLevel({ id: editingId, name, description, badgeTone }));
      toast.success(`Level "${name}" updated`);
    }
    setModalMode(null);
  };

  const columns: DataTableColumn<GameLevelConfig>[] = [
    {
      key: 'name',
      header: 'Skill Level',
      sortValue: (l) => l.name,
      render: (l) => <Badge tone={l.badgeTone}>{l.name}</Badge>,
    },
    {
      key: 'description',
      header: 'Description',
      render: (l) => <span className="typo-body">{l.description}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (l) => (
        <Badge tone={l.isActive ? 'success' : 'danger'}>
          {l.isActive ? 'Active' : 'Disabled'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (l) => (
        <div className="flex items-center gap-2">
          <Button size="sm" variant="secondary" onClick={() => openEdit(l)}>
            <Edit2 className="h-3.5 w-3.5" />
            Edit
          </Button>
          <Button
            size="sm"
            variant={l.isActive ? 'danger' : 'primary'}
            onClick={() => {
              dispatch(toggleGameLevel(l.id));
              toast.success(l.isActive ? 'Level disabled' : 'Level enabled');
            }}
          >
            {l.isActive ? 'Disable' : 'Enable'}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Game Levels"
        subtitle="Configure self-declared player skill levels available during booking."
        actions={
          <Button size="sm" onClick={openCreate}>
            <Plus className="h-3.5 w-3.5" />
            Add Level
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={levels}
        rowKey={(l) => l.id}
        searchPlaceholder="Search skill level..."
        searchKeys={['name', 'description']}
      />

      <Modal
        open={modalMode !== null}
        onClose={() => setModalMode(null)}
        title={modalMode === 'create' ? 'Add Game Level' : 'Edit Game Level'}
      >
        <div className="space-y-4">
          <FormField label="Level Name" required>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Pro"
            />
          </FormField>
          <FormField label="Badge Color">
            <Dropdown
              fullWidth
              value={badgeTone}
              onChange={(v) => setBadgeTone(v as DataTableBadgeTone)}
              options={[
                { label: 'Success (Green)', value: 'success' },
                { label: 'Info (Blue)', value: 'info' },
                { label: 'Accent (Rose)', value: 'accent' },
                { label: 'Primary (Amber)', value: 'primary' },
                { label: 'Warning (Gold)', value: 'warning' },
              ]}
            />
          </FormField>
          <FormField label="Description">
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Who should select this level?"
            />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalMode(null)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save Level</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
