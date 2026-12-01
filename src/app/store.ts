import {configureStore} from '@reduxjs/toolkit';
import tickets from '../features/ticketsSlice';
import agents from '../features/agentsSlice';
import filters from '../features/filtersSlice';
import {persist} from './persistence';

export const makeStore = () => configureStore({reducer: {tickets, agents, filters}});
export const store = makeStore();
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
let previous = store.getState().filters;
store.subscribe(() => {
    const next = store.getState().filters;
    if (next !== previous) {
        persist('desk.filters', next);
        previous = next;
    }
});
