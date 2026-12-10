import { useMemo } from 'react';
import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import type {
  BookingFlowType,
  MahjongFormat,
  SkillLevel,
} from '@/utils/data/bookings/list/bookingsData';
import {
  addToWaitlist,
  closeBookingModal,
  createBooking,
  joinOpenTable,
  openBookingModal,
  recordBookingPayment,
  setFormatFilter,
  setSkillFilter,
} from '../store/bookingsSlice';
import { allotBookingToTable } from '@/modules/tables/store/tablesSlice';

export function useBookings() {
  const dispatch = useAppDispatch();
  const { records, waitlist, filterFormat, filterSkill, modalOpen } =
    useAppSelector((state) => state.bookings);

  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      if (filterFormat !== 'All' && r.format !== filterFormat) return false;
      if (filterSkill !== 'All' && r.skill !== filterSkill) return false;
      return true;
    });
  }, [records, filterFormat, filterSkill]);

  const openTables = useMemo(
    () =>
      filteredRecords.filter(
        (r) => r.flow === 'open_host' && r.seatsBooked < r.maxSeats,
      ),
    [filteredRecords],
  );

  return {
    records: filteredRecords,
    openTables,
    waitlist,
    filterFormat,
    filterSkill,
    modalOpen,
    openModal: () => dispatch(openBookingModal()),
    closeModal: () => dispatch(closeBookingModal()),
    setFormat: (f: MahjongFormat | 'All') => dispatch(setFormatFilter(f)),
    setSkill: (s: SkillLevel | 'All') => dispatch(setSkillFilter(s)),
    submitNewBooking: (payload: {
      flow: BookingFlowType;
      hostName: string;
      customerPhone?: string;
      format: MahjongFormat;
      skill: SkillLevel;
      slotLabel: string;
      tableId?: string;
      tableName?: string;
      seatsBooked?: number;
      seatNumbers?: Array<1 | 2 | 3 | 4>;
      openSeats?: number;
      paymentMode?: 'pay_now' | 'pay_later' | 'upi_link';
      paymentMethod?: 'UPI' | 'NetBanking' | 'Card' | 'Cash' | 'Wallet';
      paymentRef?: string;
    }) => {
      const ref = `BK-${1046 + records.length}`;
      dispatch(createBooking(payload));
      if (payload.tableId && payload.seatNumbers?.length) {
        dispatch(
          allotBookingToTable({
            tableId: payload.tableId,
            bookingRef: ref,
            playerName: payload.hostName,
            mode: payload.flow === 'private' ? 'private' : 'open',
            seatNumbers: payload.seatNumbers,
            format: payload.format,
            skillLevel: payload.skill,
          }),
        );
      }
      toast.success(
        payload.flow === 'private'
          ? 'Private table booked (all 4 seats blocked)'
          : payload.flow === 'open_host'
            ? 'Open table hosted! WhatsApp invite link ready.'
            : `Joined ${payload.tableName ?? 'table'} (${payload.seatsBooked ?? 1} seat)`,
      );
      dispatch(closeBookingModal());
    },
    reserveOpenSeat: (bookingId: string, seatsToReserve = 1) => {
      dispatch(joinOpenTable({ bookingId, seatsToReserve }));
      toast.success(`Reserved ${seatsToReserve} seat(s) on open table`);
    },
    recordPayment: (payload: {
      bookingId: string;
      paymentMethod: 'UPI' | 'NetBanking' | 'Card' | 'Cash' | 'Wallet';
      paymentRef?: string;
    }) => {
      dispatch(recordBookingPayment(payload));
      toast.success(`Payment verified via ${payload.paymentMethod}`);
    },
    joinWaitlist: (payload: {
      playerName: string;
      slotLabel: string;
      format: MahjongFormat;
      skill: SkillLevel;
      seatsNeeded: number;
    }) => {
      dispatch(addToWaitlist(payload));
      toast.success('Added to slot waitlist');
    },
  };
}
