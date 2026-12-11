import { BookingFlowModal } from '@/modules/bookings/components/BookingFlowModal';
import { TableBlocks } from './TableBlocks';
import type { useTablesMap } from '../hooks/useTablesMap';

export function TableActions({
  workspace,
}: {
  workspace: ReturnType<typeof useTablesMap>;
}) {
  const {
    action,
    availability,
    scope,
    date,
    selectedSlotId,
    closeAction,
    canReadBlocks,
    canCreateBlock,
    canRemoveBlock,
  } = workspace;
  if (!action) return null;
  const table = availability.find(({ id }) => id === action.tableId);
  if (action.type === 'maintenance' && action.tableId && canReadBlocks) {
    return (
      <TableBlocks
        scope={scope}
        table={table ?? { id: action.tableId }}
        close={closeAction}
        create={canCreateBlock}
        remove={canRemoveBlock}
        initialReason={action.reason}
      />
    );
  }
  if (action.type === 'booking' && table) {
    return (
      <BookingFlowModal
        key={table.id}
        open
        initialDate={date}
        initialSlot={action.slotId ?? selectedSlotId}
        preferredTable={table.id}
        initialFlow={
          table.session?.bookingMode === 'open'
            ? 'open_join'
            : action.mode === 'open'
              ? 'open_host'
              : 'private'
        }
        initialSeats={action.seats}
        initialPlayerName={action.playerName}
        initialFormat={action.format}
        initialSkillLevel={action.skillLevel}
        onClose={closeAction}
      />
    );
  }
  return null;
}
