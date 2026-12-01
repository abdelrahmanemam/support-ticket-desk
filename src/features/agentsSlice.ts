import {createSlice} from '@reduxjs/toolkit';
import type {Agent} from '../types';
import {loadInitialData} from './ticketsSlice';

const slice = createSlice({
    name: 'agents', initialState: [] as Agent[], reducers: {}, extraReducers: builder => {
        builder.addCase(loadInitialData.fulfilled, (_, action) => action.payload.agents);
    }
});
export default slice.reducer;
