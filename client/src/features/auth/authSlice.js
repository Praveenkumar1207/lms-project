import {createSlice} from '@reduxjs/toolkit';

import {
  clearStoredTokens,
  getStoredAccessToken,
  setStoredTokens,
} from '../../services/api';

const initialState = {
  user: null,
  accessToken: getStoredAccessToken(),
  status: 'idle',
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      const {user, accessToken, refreshToken} = action.payload;

      state.user = user ?? state.user;
      state.accessToken = accessToken ?? state.accessToken;
      state.status = 'succeeded';
      state.error = null;

      setStoredTokens({accessToken, refreshToken});
    },
    setAuthStatus: (state, action) => {
      state.status = action.payload;
    },
    setAuthError: (state, action) => {
      state.status = 'failed';
      state.error = action.payload;
    },
    clearCredentials: (state) => {
      state.user = null;
      state.accessToken = null;
      state.status = 'idle';
      state.error = null;

      clearStoredTokens();
    },
  },
});

export const {clearCredentials, setAuthError, setAuthStatus, setCredentials} =
  authSlice.actions;
export default authSlice.reducer;
