import {createSelector, createSlice, type PayloadAction} from '@reduxjs/toolkit';
import type {TicketPriority, TicketStatus} from '../types';
import type {RootState} from '../app/store';
import {readStored} from '../app/persistence';

export interface Filters {
    status: TicketStatus | '';
    priority: TicketPriority | '';
    assignee: string;
    search: string
}

const defaults: Filters = {status: '', priority: '', assignee: '', search: ''};

function restore(): Filters {
    const value = readStored('desk.filters');
    if (!value || typeof value !== 'object') return defaults;
    return {
        status: 'status' in value && (value.status === 'open' || value.status === 'in_progress' || value.status === 'resolved') ? value.status : '',
        priority: 'priority' in value && (value.priority === 'low' || value.priority === 'medium' || value.priority === 'high' || value.priority === 'urgent') ? value.priority : '',
        assignee: 'assignee' in value && typeof value.assignee === 'string' ? value.assignee : '',
        search: 'search' in value && typeof value.search === 'string' ? value.search : '',
    };
}

const slice = createSlice({
    name: 'filters', initialState: restore(), reducers: {
        setFilters: (state, action: PayloadAction<Partial<Filters>>) => {
            Object.assign(state, action.payload);
        },
        clearFilters: () => defaults,
    }
});
export const {setFilters, clearFilters} = slice.actions;
export const selectFilters = createSelector([(s: RootState) => s.filters], filters => filters);
export default slice.reducer;
