import {
  configureStore,
  isRejectedWithValue,
  type Middleware,
} from '@reduxjs/toolkit';
import toast from 'react-hot-toast';
import { sessionReducer } from '@/modules/session/sessionSlice';
import { themeReducer } from '@/lib/theme/themeSlice';
import { tablesReducer } from '@/modules/tables';
import { bookingsReducer } from '@/modules/bookings';
import { gamesReducer } from '@/modules/games/store/gamesSlice';
import { eventsReducer } from '@/modules/events';

const rtkErrorMiddleware: Middleware = () => (next) => (action) => {
  if (isRejectedWithValue(action)) {
    const payload = action.payload as { message?: string } | undefined;
    toast.error(payload?.message ?? 'Request failed. Please try again.');
  }
  return next(action);
};

export const store = configureStore({
  reducer: {
    session: sessionReducer,
    theme: themeReducer,
    tables: tablesReducer,
    bookings: bookingsReducer,
    games: gamesReducer,
    events: eventsReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(rtkErrorMiddleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
