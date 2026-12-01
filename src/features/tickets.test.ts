import {afterEach, describe, expect, it, vi} from 'vitest';
import reducer, {
    changeTicket,
    loadInitialData,
    removeTicket,
    saveTicket,
    selectStatusCounts,
    selectVisibleTicketIds
} from './ticketsSlice';
import {setFilters} from './filtersSlice';
import {makeStore} from '../app/store';
import * as api from '../api/mockApi';
import type {Ticket} from '../types';

const first: Ticket = {
    id: 't1',
    title: 'Cannot sign in',
    description: 'Invalid reset token',
    priority: 'urgent',
    status: 'open',
    assigneeId: 'a1',
    createdAt: '2026-10-01T09:15:00Z'
};
const second: Ticket = {
    ...first,
    id: 't2',
    title: 'Invoice problem',
    description: 'Charged twice',
    priority: 'low',
    status: 'resolved',
    assigneeId: null
};

function loaded() {
    return reducer(undefined, loadInitialData.fulfilled({tickets: [first, second], agents: [], syncedAt: 100}, 'load'));
}

afterEach(() => vi.restoreAllMocks());
describe('tickets reducer', () => {
    it('updates optimistically, then restores the complete previous ticket on failure', () => {
        const arg = {id: 't1', patch: {status: 'resolved' as const, assigneeId: null}};
        const before = loaded();
        const pending = reducer(before, changeTicket.pending('request', arg));
        expect(pending.entities.t1).toMatchObject(arg.patch);
        expect(pending.entities.t2).toBe(before.entities.t2);
        const failed = reducer(pending, changeTicket.rejected(new Error('Offline'), 'request', arg));
        expect(failed.entities.t1).toEqual(first);
        expect(failed.pending.t1).toBeUndefined();
        expect(failed.mutationErrors.t1).toBe('Offline');
    });
    it('ignores stale rollback actions', () => {
        const arg = {id: 't1', patch: {status: 'resolved' as const}};
        const pending = reducer(loaded(), changeTicket.pending('current', arg));
        expect(reducer(pending, changeTicket.rejected(new Error('Old'), 'stale', arg))).toBe(pending);
    });
    it('keeps a ticket until deletion succeeds and retains it on failure', () => {
        const pending = reducer(loaded(), removeTicket.pending('delete', 't1'));
        expect(pending.entities.t1).toEqual(first);
        expect(reducer(pending, removeTicket.rejected(new Error('Offline'), 'delete', 't1')).entities.t1).toEqual(first);
        expect(reducer(pending, removeTicket.fulfilled(undefined, 'delete', 't1')).entities.t1).toBeUndefined();
    });
});
describe('memoized selectors', () => {
    it('combines filters and searches descriptions without case sensitivity', () => {
        const store = makeStore();
        store.dispatch(loadInitialData.fulfilled({tickets: [first, second], agents: [], syncedAt: 100}, 'load'));
        store.dispatch(setFilters({status: 'open', priority: 'urgent', assignee: 'a1', search: 'RESET TOKEN'}));
        expect(selectVisibleTicketIds(store.getState())).toEqual(['t1']);
        const selected = selectVisibleTicketIds(store.getState());
        store.dispatch(saveTicket.pending('create', {
            title: 'Another',
            description: 'Details',
            priority: 'low',
            assigneeId: null
        }));
        expect(selectVisibleTicketIds(store.getState())).toBe(selected);
        expect(selectStatusCounts(store.getState())).toEqual({open: 1, in_progress: 0, resolved: 1});
        store.dispatch(setFilters({status: '', priority: '', assignee: 'unassigned', search: ''}));
        expect(selectVisibleTicketIds(store.getState())).toEqual(['t2']);
    });
});
describe('initial loading', () => {
    it('starts both requests concurrently and suppresses duplicate loads', async () => {
        let resolveTickets: (value: Ticket[]) => void = () => {
            throw new Error('Not initialized');
        };
        const tickets = vi.spyOn(api, 'fetchTickets').mockImplementation(() => new Promise(resolve => {
            resolveTickets = resolve;
        }));
        const agents = vi.spyOn(api, 'fetchAgents').mockResolvedValue([]);
        const store = makeStore();
        const request = store.dispatch(loadInitialData());
        expect(tickets).toHaveBeenCalledTimes(1);
        expect(agents).toHaveBeenCalledTimes(1);
        await store.dispatch(loadInitialData());
        expect(tickets).toHaveBeenCalledTimes(1);
        resolveTickets([first]);
        await request;
        expect(store.getState().tickets.status).toBe('ready');
    });
    it('shows a failure and permits recovery on retry', async () => {
        vi.spyOn(api, 'fetchTickets').mockRejectedValueOnce(new Error('Offline')).mockResolvedValueOnce([first]);
        vi.spyOn(api, 'fetchAgents').mockResolvedValue([]);
        const store = makeStore();
        await store.dispatch(loadInitialData());
        expect(store.getState().tickets.status).toBe('error');
        expect(store.getState().tickets.error).toBe('Offline');
        await store.dispatch(loadInitialData());
        expect(store.getState().tickets.status).toBe('ready');
    });
});
