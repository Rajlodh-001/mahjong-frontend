import { useEffect, useRef, useState } from 'react';
import { useStore } from 'react-redux';
import toast from 'react-hot-toast';
import { useAppDispatch } from '@/app/hooks';
import type { RootState } from '@/app/store';
import { axiosClient, type ApiError } from '@/lib/http/axiosClient';
import { storeHeaders, type StoreScope } from '@/modules/session/tenantApi';
import { bookingsApi, type Wind } from '../api/bookingsApi';

export interface BookingFormHold {
  id: string;
  token: string;
  expiresAt: string;
  tableName: string;
  playerName: string;
  positions: Wind[];
  amountMinorUnits: number | null;
  scope: StoreScope;
}

export function useBookingFormHold(confirming: boolean) {
  const store = useStore<RootState>();
  const dispatch = useAppDispatch();
  const current = useRef<BookingFormHold | null>(null);
  const [hold, setHold] = useState<BookingFormHold | null>(null);
  const [release, releasing] = bookingsApi.useManageFormHoldMutation();

  function start(next: BookingFormHold) {
    current.current = next;
    setHold(next);
  }

  function clear() {
    current.current = null;
    setHold(null);
  }

  useEffect(() => {
    const releaseOnLeave = () => {
      const pending = current.current;
      const session = store.getState().session;
      if (
        !pending ||
        !session.tokens ||
        session.sessionId !== pending.scope.sessionId
      )
        return;
      void fetch(
        axiosClient.getUri({
          url: `/store/bookings/${pending.id}/release-hold`,
        }),
        {
          method: 'POST',
          keepalive: true,
          headers: {
            ...storeHeaders(pending.scope),
            Authorization: `Bearer ${session.tokens.accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ token: pending.token }),
        },
      ).catch(() => undefined);
    };
    const handlePageHide = () => {
      releaseOnLeave();
      clear();
    };
    window.addEventListener('pagehide', handlePageHide);
    return () => {
      window.removeEventListener('pagehide', handlePageHide);
      releaseOnLeave();
    };
  }, [store]);

  useEffect(() => {
    if (!hold || confirming || releasing.isLoading) return;
    let pending = false;
    let stopped = false;
    let expiresAt = Date.parse(hold.expiresAt);
    const timer = window.setInterval(() => {
      if (pending || current.current !== hold) return;
      pending = true;
      void dispatch(
        bookingsApi.endpoints.manageFormHold.initiate(
          {
            id: hold.id,
            scope: hold.scope,
            token: hold.token,
            operation: 'renew',
          },
          { track: false },
        ),
      )
        .unwrap()
        .then((result) => {
          if (result) expiresAt = Date.parse(result.holdExpiresAt);
        })
        .catch((error: ApiError) => {
          if (stopped || current.current !== hold) return;
          if (
            [403, 404, 409].includes(error.statusCode) ||
            Date.now() >= expiresAt
          ) {
            clear();
            toast.error(
              'Your seat lock ended. Refresh availability and lock the seats again.',
            );
          }
        })
        .finally(() => {
          pending = false;
        });
    }, 8_000);
    return () => {
      stopped = true;
      window.clearInterval(timer);
    };
  }, [hold, confirming, releasing.isLoading, dispatch]);

  async function releaseSeats() {
    const pending = current.current;
    if (!pending) return true;
    try {
      await release({
        id: pending.id,
        scope: pending.scope,
        token: pending.token,
        operation: 'release',
      }).unwrap();
      if (current.current === pending) clear();
      return true;
    } catch (error) {
      toast.error(
        (error as ApiError).message ||
          'Could not release the seats. The lock expires automatically.',
      );
      return false;
    }
  }

  return { hold, start, clear, releaseSeats, isReleasing: releasing.isLoading };
}
