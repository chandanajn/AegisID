import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { AuthState } from '../../types';

const baseUrl = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as any).auth?.token;
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['Aadhaar', 'Fraud', 'Users', 'Reports'],
  endpoints: (builder) => ({
    login: builder.mutation<any, any>({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
    }),
    getAadhaarSearch: builder.query<any, any>({
      query: (params) => ({
        url: '/aadhaar/search',
        params,
      }),
      providesTags: ['Aadhaar'],
    }),
    getAadhaarById: builder.query<any, string>({
      query: (id) => `/aadhaar/${id}`,
      providesTags: ['Aadhaar'],
    }),
    uploadAadhaar: builder.mutation<any, FormData>({
      query: (formData) => ({
        url: '/aadhaar/upload',
        method: 'POST',
        body: formData,
      }),
      invalidatesTags: ['Aadhaar', 'Fraud'],
    }),
    getFraudStats: builder.query<any, void>({
      query: () => '/fraud/dashboard/stats',
      providesTags: ['Fraud'],
    }),
    getFraudStatus: builder.query<any, string>({
      query: (verId) => `/fraud/status/${verId}`,
    }),
    getAuditTrail: builder.query<any, any>({
      query: (params) => ({
        url: '/reports/audit-trail',
        params,
      }),
      providesTags: ['Reports'],
    }),
    getAdminSystemHealth: builder.query<any, void>({
      query: () => '/admin/system-health',
    }),
  }),
});

export const {
  useLoginMutation,
  useGetAadhaarSearchQuery,
  useGetAadhaarByIdQuery,
  useUploadAadhaarMutation,
  useGetFraudStatsQuery,
  useGetFraudStatusQuery,
  useGetAuditTrailQuery,
  useGetAdminSystemHealthQuery,
} = apiSlice;
