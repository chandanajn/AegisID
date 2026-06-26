import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AadhaarRecord } from '../../types';

interface AadhaarState {
  records: AadhaarRecord[];
  searchFilters: {
    name?: string;
    aadhaar_number?: string;
    state?: string;
    district?: string;
    fraud_status?: string;
  };
  pagination: {
    page: number;
    per_page: number;
    total: number;
    total_pages: number;
  };
  selectedRecord: AadhaarRecord | null;
}

const initialState: AadhaarState = {
  records: [],
  searchFilters: {},
  pagination: { page: 1, per_page: 20, total: 0, total_pages: 1 },
  selectedRecord: null,
};

const aadhaarSlice = createSlice({
  name: 'aadhaar',
  initialState,
  reducers: {
    setSearchFilters: (state, action: PayloadAction<AadhaarState['searchFilters']>) => {
      state.searchFilters = action.payload;
      state.pagination.page = 1; // Reset to page 1 on search
    },
    setPaginationPage: (state, action: PayloadAction<number>) => {
      state.pagination.page = action.payload;
    },
    setSelectedRecord: (state, action: PayloadAction<AadhaarRecord | null>) => {
      state.selectedRecord = action.payload;
    },
  },
});

export const { setSearchFilters, setPaginationPage, setSelectedRecord } = aadhaarSlice.actions;
export default aadhaarSlice.reducer;
