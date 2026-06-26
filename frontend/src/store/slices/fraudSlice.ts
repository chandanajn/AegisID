import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { FraudDashboardStats, FraudPattern } from '../../types';

interface FraudState {
  dashboardStats: FraudDashboardStats | null;
  patterns: FraudPattern[];
  verificationQueue: Array<{ id: string; aadhaar_number: string; name: string; status: string }>;
}

const initialState: FraudState = {
  dashboardStats: null,
  patterns: [],
  verificationQueue: [],
};

const fraudSlice = createSlice({
  name: 'fraud',
  initialState,
  reducers: {
    setDashboardStats: (state, action: PayloadAction<FraudDashboardStats>) => {
      state.dashboardStats = action.payload;
    },
    setPatterns: (state, action: PayloadAction<FraudPattern[]>) => {
      state.patterns = action.payload;
    },
  },
});

export const { setDashboardStats, setPatterns } = fraudSlice.actions;
export default fraudSlice.reducer;
