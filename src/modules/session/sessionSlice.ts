import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface SessionTokens {
  accessToken: string;
  refreshToken: string;
}

interface SessionState {
  tokens: SessionTokens | null;
  organizationId: string | null;
  storeId: string | null;
}

const initialState: SessionState = {
  tokens: null,
  organizationId: null,
  storeId: null,
};

const session = createSlice({
  name: 'session',
  initialState,
  reducers: {
    signedIn: (_, action: PayloadAction<SessionTokens>): SessionState => ({
      ...initialState,
      tokens: action.payload,
    }),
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
  signedOut,
  selectOrganization,
  selectInitialOrganization,
  selectStore,
} = session.actions;
export const sessionReducer = session.reducer;
