import {createAsyncThunk, createEntityAdapter, createSelector, createSlice} from '@reduxjs/toolkit';
import * as api from '../api/mockApi';
import type {Ticket, TicketPatch} from '../types';
import type {RootState} from '../app/store';
import {selectFilters} from './filtersSlice';

const adapter = createEntityAdapter<Ticket>();
type RequestState = { requestId: string; previous: Ticket; kind: 'update' | 'delete' };
const initialState = adapter.getInitialState({
    status: 'idle' as 'idle' | 'loading' | 'error' | 'ready', error: null as string | null,
    lastSynced: null as number | null, creating: false, createError: null as string | null,
    pending: {} as Record<string, RequestState | undefined>,
    mutationErrors: {} as Record<string, string | undefined>,
});
export const loadInitialData = createAsyncThunk('tickets/load', async () => {
    const [tickets, agents] = await Promise.all([api.fetchTickets(), api.fetchAgents()]);
    return {tickets, agents, syncedAt: Date.now()};
}, {
    condition: (_, {getState}) => {
        const {tickets} = getState() as RootState;
        return tickets.status === 'idle' || tickets.status === 'error';
    }
});
export const saveTicket = createAsyncThunk('tickets/create', api.createTicket, {
    condition: (_, {getState}) => !(getState() as RootState).tickets.creating,
});
export const changeTicket = createAsyncThunk('tickets/update', async ({id, patch}: {
    id: string;
    patch: TicketPatch
}) => api.updateTicket(id, patch), {
    condition: ({id}, {getState}) => !(getState() as RootState).tickets.pending[id],
});
export const removeTicket = createAsyncThunk('tickets/delete', api.deleteTicket, {
    condition: (id, {getState}) => !(getState() as RootState).tickets.pending[id],
});
const slice = createSlice({
    name: 'tickets', initialState, reducers: {
        dismissError(state, {payload}: { payload: string }) {
            delete state.mutationErrors[payload];
        },
    }, extraReducers: builder => {
        builder.addCase(loadInitialData.pending, state => {
            state.status = 'loading';
            state.error = null;
        })
            .addCase(loadInitialData.fulfilled, (state, action) => {
                adapter.setAll(state, action.payload.tickets);
                state.status = 'ready';
                state.lastSynced = action.payload.syncedAt;
            })
            .addCase(loadInitialData.rejected, (state, action) => {
                state.status = 'error';
                state.error = action.error.message ?? 'Could not load tickets.';
            })
            .addCase(saveTicket.pending, state => {
                state.creating = true;
                state.createError = null;
            })
            .addCase(saveTicket.fulfilled, (state, action) => {
                adapter.addOne(state, action.payload);
                state.creating = false;
                state.lastSynced = Date.now();
            })
            .addCase(saveTicket.rejected, (state, action) => {
                state.creating = false;
                state.createError = action.error.message ?? 'Could not create ticket.';
            })
            .addCase(changeTicket.pending, (state, action) => {
                const {id, patch} = action.meta.arg;
                const ticket = state.entities[id];
                if (ticket) {
                    state.pending[id] = {requestId: action.meta.requestId, previous: {...ticket}, kind: 'update'};
                    adapter.updateOne(state, {id, changes: patch});
                    delete state.mutationErrors[id];
                }
            })
            .addCase(changeTicket.fulfilled, (state, action) => {
                const id = action.meta.arg.id;
                if (state.pending[id]?.requestId !== action.meta.requestId) return;
                adapter.setOne(state, action.payload);
                delete state.pending[id];
                state.lastSynced = Date.now();
            })
            .addCase(changeTicket.rejected, (state, action) => {
                const id = action.meta.arg.id;
                const pending = state.pending[id];
                if (pending?.requestId !== action.meta.requestId) return;
                adapter.setOne(state, pending.previous);
                delete state.pending[id];
                state.mutationErrors[id] = action.error.message ?? 'Update failed.';
            })
            .addCase(removeTicket.pending, (state, action) => {
                const ticket = state.entities[action.meta.arg];
                if (ticket) {
                    state.pending[ticket.id] = {
                        requestId: action.meta.requestId,
                        previous: {...ticket},
                        kind: 'delete'
                    };
                    delete state.mutationErrors[ticket.id];
                }
            })
            .addCase(removeTicket.fulfilled, (state, action) => {
                adapter.removeOne(state, action.meta.arg);
                delete state.pending[action.meta.arg];
                state.lastSynced = Date.now();
            })
            .addCase(removeTicket.rejected, (state, action) => {
                delete state.pending[action.meta.arg];
                state.mutationErrors[action.meta.arg] = action.error.message ?? 'Delete failed.';
            });
    }
});
export const {dismissError} = slice.actions;
export default slice.reducer;
export const ticketSelectors = adapter.getSelectors((state: RootState) => state.tickets);
export const selectVisibleTicketIds = createSelector([ticketSelectors.selectAll, selectFilters], (tickets, filters) => {
    const query = filters.search.trim().toLowerCase();
    return tickets.filter(ticket => (!filters.status || ticket.status === filters.status) && (!filters.priority || ticket.priority === filters.priority) && (!filters.assignee || (filters.assignee === 'unassigned' ? ticket.assigneeId === null : ticket.assigneeId === filters.assignee)) && (!query || `${ticket.title} ${ticket.description}`.toLowerCase().includes(query))).map(ticket => ticket.id);
});
export const selectStatusCounts = createSelector([ticketSelectors.selectAll], tickets => tickets.reduce((counts, ticket) => {
    counts[ticket.status]++;
    return counts;
}, {open: 0, in_progress: 0, resolved: 0}));
