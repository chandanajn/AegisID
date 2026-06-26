import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import aadhaarReducer from './slices/aadhaarSlice';
import fraudReducer from './slices/fraudSlice';
import { apiSlice } from './slices/apiSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    aadhaar: aadhaarReducer,
    fraud: fraudReducer,
    [apiSlice.reducerPath]: apiSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(apiSlice.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
