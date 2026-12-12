import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type PortalRole = "tenant" | "super_admin";

export interface SessionTokens {
  accessToken: string;
  refreshToken: string;
}

export interface BrowserSession {
  tokens: SessionTokens;
  organizationId: string | null;
  storeId: string | null;
}

interface SessionState {
  tokens: SessionTokens | null;
  sessionId: string | null;
  platformPermissions: string[];
  organizationId: string | null;
  storeId: string | null;
  portalRole: PortalRole;
  userEmail: string | null;
  restoration: "pending" | "failed" | null;
}

const initialState: SessionState = {
  tokens: null,
  sessionId: null,
  platformPermissions: [],
  organizationId: null,
  storeId: null,
  portalRole: "tenant",
  userEmail: null,
  restoration: null,
};

const session = createSlice({
  name: "session",
  initialState,
  reducers: {
    signedIn: (
      _,
      action: PayloadAction<
        SessionTokens & {
          sessionId: string;
          portalRole?: PortalRole;
          userEmail?: string | null;
          platformPermissions: string[];
          organizationId?: string | null;
          storeId?: string | null;
        }
      >,
    ): SessionState => ({
      ...initialState,
      sessionId: action.payload.sessionId,
      platformPermissions: action.payload.platformPermissions,
      organizationId: action.payload.organizationId ?? null,
      storeId: action.payload.storeId ?? null,
      tokens: {
        accessToken: action.payload.accessToken,
        refreshToken: action.payload.refreshToken,
      },
      portalRole: action.payload.portalRole ?? "tenant",
      userEmail: action.payload.userEmail ?? null,
    }),
    restoreStarted: (
      _,
      action: PayloadAction<BrowserSession & { sessionId: string }>,
    ): SessionState => ({
      ...initialState,
      ...action.payload,
      restoration: "pending",
    }),
    restoreFailed: (state) => {
      state.restoration = "failed";
    },
    setPortalRole: (
      state,
      action: PayloadAction<{
        portalRole: PortalRole;
        userEmail?: string | null;
      }>,
    ) => {
      state.portalRole = action.payload.portalRole;
      if (action.payload.userEmail !== undefined) {
        state.userEmail = action.payload.userEmail;
      }
    },
    tokensRotated: (state, action: PayloadAction<SessionTokens>) => {
      state.tokens = action.payload;
    },
    signedOut: () => initialState,
    selectOrganization: (state, action: PayloadAction<string | null>) => {
      if (state.organizationId === action.payload) return;
      state.organizationId = action.payload;
      state.storeId = null;
    },
    selectInitialOrganization: (
      state,
      action: PayloadAction<{
        accessToken: string;
        organizationId: string | null;
      }>,
    ) => {
      if (
        state.tokens?.accessToken === action.payload.accessToken &&
        !state.organizationId
      )
        state.organizationId = action.payload.organizationId;
    },
    selectStore: (
      state,
      action: PayloadAction<{ organizationId: string; storeId: string | null }>,
    ) => {
      if (state.organizationId === action.payload.organizationId)
        state.storeId = action.payload.storeId;
    },
  },
});

export const {
  signedIn,
  restoreStarted,
  restoreFailed,
  setPortalRole,
  signedOut,
  tokensRotated,
  selectOrganization,
  selectInitialOrganization,
  selectStore,
} = session.actions;
export const sessionReducer = session.reducer;
