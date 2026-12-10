import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import {
  getSlotById,
  PREDEFINED_SLOTS,
  type ParlorTable,
  type PlayingAreaId,
} from '@/utils/data/tables/inventory/tablesInventory';
import {
  allotBookingToTable,
  createParlorTable,
  createPlayingArea,
  selectTable,
  setSelectedArea,
  setSelectedSlotId,
  toggleMaintenanceBlock,
  updateParlorTable,
} from '../store/tablesSlice';

export function useTablesMap() {
  const dispatch = useAppDispatch();
  const { selectedSlotId, selectedArea, selectedTableId, areas, slots, tables } =
    useAppSelector((state) => state.tables);

  const [createAreaOpen, setCreateAreaOpen] = useState(false);
  const [createTableOpen, setCreateTableOpen] = useState(false);
  const [editingTable, setEditingTable] = useState<ParlorTable | null>(null);

  const activeSlot = useMemo(
    () => slots.find((s) => s.id === selectedSlotId) ?? getSlotById(selectedSlotId) ?? PREDEFINED_SLOTS[0],
    [slots, selectedSlotId],
  );

  const visibleTables = useMemo(() => {
    return tables.filter(
      (t) =>
        t.slotId === selectedSlotId &&
        (selectedArea === 'all' || t.areaId === selectedArea),
    );
  }, [tables, selectedSlotId, selectedArea]);

  const selectedTable = useMemo(
    () => tables.find((t) => t.id === selectedTableId) ?? null,
    [tables, selectedTableId],
  );

  const stats = useMemo(() => {
    const allSeats = visibleTables.flatMap((t) => t.seats);
    return {
      free: allSeats.filter((s) => s.status === 'free').length,
      booked: allSeats.filter((s) => s.status === 'booked').length,
      held: allSeats.filter((s) => s.status === 'held').length,
      blocked: allSeats.filter((s) => s.status === 'blocked').length,
    };
  }, [visibleTables]);

  return {
    slots,
    activeSlot,
    areas,
    selectedSlotId,
    selectedArea,
    visibleTables,
    selectedTable,
    stats,
    createAreaOpen,
    createTableOpen,
    editingTable,
    openCreateArea: () => setCreateAreaOpen(true),
    closeCreateArea: () => setCreateAreaOpen(false),
    openCreateTable: () => {
      setEditingTable(null);
      setCreateTableOpen(true);
    },
    openEditTable: (table: ParlorTable) => {
      setEditingTable(table);
      setCreateTableOpen(true);
    },
    closeCreateTable: () => {
      setCreateTableOpen(false);
      setEditingTable(null);
    },
    setSlot: (id: string) => dispatch(setSelectedSlotId(id)),
    setArea: (area: PlayingAreaId | 'all') => dispatch(setSelectedArea(area)),
    openTableDrawer: (id: string) => dispatch(selectTable(id)),
    closeTableDrawer: () => dispatch(selectTable(null)),
    submitNewArea: (name: string) => {
      dispatch(createPlayingArea({ name }));
      toast.success(`Playing area "${name}" created`);
      setCreateAreaOpen(false);
    },
    submitNewTable: (payload: {
      name: string;
      areaId: string;
      format: ParlorTable['format'];
    }) => {
      dispatch(createParlorTable(payload));
      toast.success(`Table "${payload.name}" added`);
      setCreateTableOpen(false);
    },
    submitEditTable: (payload: {
      id: string;
      name: string;
      areaId: string;
      format: ParlorTable['format'];
    }) => {
      dispatch(updateParlorTable(payload));
      toast.success(`Table "${payload.name}" updated`);
      setCreateTableOpen(false);
      setEditingTable(null);
    },
    toggleMaintenance: (tableId: string, reason?: string) => {
      dispatch(toggleMaintenanceBlock({ tableId, reason }));
      toast.success('Table status updated');
    },
    allotTable: (payload: {
      tableId: string;
      bookingRef: string;
      playerName: string;
      mode: 'private' | 'open';
      seatNumbers: Array<1 | 2 | 3 | 4>;
      format?: ParlorTable['format'];
      skillLevel?: ParlorTable['skillLevel'];
    }) => {
      dispatch(allotBookingToTable(payload));
      toast.success(
        payload.mode === 'private'
          ? `Assigned private table (${payload.bookingRef})`
          : `Reserved ${payload.seatNumbers.length} seat(s) on open table`,
      );
    },
  };
}
