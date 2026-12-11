import { setupListeners } from "@reduxjs/toolkit/query";
import { configureStore, createListenerMiddleware } from "@reduxjs/toolkit";
import { baseApi } from "@/lib/http/baseApi";
import { bindHttpSession, normalizeApiError } from "@/lib/http/axiosClient";
import {
  restoreFailed,
  restoreStarted,
  sessionReducer,
  signedIn,
  signedOut,
  tokensRotated,
} from "@/modules/session/sessionSlice";
import {
  readBrowserSession,
  saveBrowserSession,
} from "@/modules/session/browserSession";
import {
  getSessionIdentity,
  listOrganizations,
  listStores,
  nextSessionId,
} from "@/modules/session/sessionApi";
import { themeReducer } from "@/lib/theme/themeSlice";
import { tablesReducer } from "@/modules/tables";
import { bookingsReducer } from "@/modules/bookings";
import { gamesReducer } from "@/modules/games/store/gamesSlice";
import { eventsReducer } from "@/modules/events";

const lifecycle = createListenerMiddleware();
const savedSession = readBrowserSession();
const initialSession = savedSession
  ? sessionReducer(
      undefined,
      restoreStarted({ ...savedSession, sessionId: nextSessionId() }),
    )
  : undefined;

export const store = configureStore({
  devTools: import.meta.env.DEV,
  preloadedState: initialSession ? { session: initialSession } : undefined,
  reducer: {
    [baseApi.reducerPath]: baseApi.reducer,
    session: sessionReducer,
    theme: themeReducer,
    tables: tablesReducer,
    bookings: bookingsReducer,
    games: gamesReducer,
    events: eventsReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .prepend(lifecycle.middleware)
      .concat(baseApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

bindHttpSession({
  read: () => store.getState().session,
  rotate: (tokens) => {
    store.dispatch(tokensRotated(tokens));
  },
  end: () => {
    store.dispatch(signedOut());
  },
});
lifecycle.startListening({
  predicate: (action) => signedIn.match(action) || signedOut.match(action),
  effect: (_, api) => {
    api.dispatch(baseApi.util.resetApiState());
  },
});

let lastSession = store.getState().session;
let restoration: AbortController | undefined;
store.subscribe(() => {
  const session = store.getState().session;
  if (session === lastSession) return;
  if (session.sessionId !== lastSession.sessionId) restoration?.abort();
  lastSession = session;
  const { tokens, organizationId, storeId } = session;
  saveBrowserSession(tokens ? { tokens, organizationId, storeId } : null);
});

export async function restoreBrowserSession() {
  const saved = store.getState().session;
  if (!saved.restoration || !saved.tokens || !saved.sessionId || restoration)
    return;
  const controller = new AbortController();
  restoration = controller;
  const { signal } = controller;
  const sessionId = saved.sessionId;
  if (saved.restoration === "failed") {
    store.dispatch(
      restoreStarted({
        sessionId,
        tokens: saved.tokens,
        organizationId: saved.organizationId,
        storeId: saved.storeId,
      }),
    );
  }
  try {
    const identity = await getSessionIdentity(undefined, signal);
    let organizationId: string | null = null;
    let storeId: string | null = null;
    if (identity.portalRole === "tenant" && saved.organizationId) {
      const organizations = await listOrganizations(signal);
      if (organizations.some(({ id }) => id === saved.organizationId)) {
        organizationId = saved.organizationId;
        if (saved.storeId) {
          try {
            const stores = await listStores(organizationId, signal);
            if (stores.some(({ id }) => id === saved.storeId))
              storeId = saved.storeId;
          } catch (error) {
            const { statusCode } = normalizeApiError(error);
            if (statusCode !== 403 && statusCode !== 404) throw error;
            organizationId = null;
          }
        }
      }
    }

    const current = store.getState().session;
    if (!signal.aborted && current.sessionId === sessionId && current.tokens) {
      store.dispatch(
        signedIn({
          ...current.tokens,
          ...identity,
          sessionId,
          organizationId,
          storeId,
        }),
      );
    }
  } catch (error) {
    if (signal.aborted || store.getState().session.sessionId !== sessionId)
      return;
    if (normalizeApiError(error).statusCode === 401)
      store.dispatch(signedOut());
    else store.dispatch(restoreFailed());
  } finally {
    if (restoration === controller) restoration = undefined;
  }
}

setupListeners(store.dispatch);
if (initialSession) void restoreBrowserSession();
