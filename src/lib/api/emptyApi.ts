import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

// TODO: add API_URL from other place (idk where)
const API_URL = "http://localhost:8000/api"

export const emptySplitApi = createApi({
  baseQuery: fetchBaseQuery({ baseUrl: API_URL}),
  endpoints: () => ({}),
});