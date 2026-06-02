import {configureStore} from '@reduxjs/toolkit';

import {setAuthStore} from '../services/api';
import authReducer, {
  clearCredentials,
  setCredentials,
} from '../features/loginAndSignUp/authSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
  },
});

setAuthStore(store, {
  clearCredentials,
  setCredentials,
});
