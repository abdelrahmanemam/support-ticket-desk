import {useEffect, useState} from 'react';
import {useAppDispatch, useAppSelector} from '../app/hooks';
import {clearFilters, selectFilters, setFilters} from '../features/filtersSlice';
import {useDebouncedValue} from '../hooks/useDebouncedValue';
import type {TicketPriority, TicketStatus} from '../types';

export function Filters() {
    const dispatch = useAppDispatch();
    const filters = useAppSelector(selectFilters);
    const agents = useAppSelector(s => s.agents);
    const [search, setSearch] = useState(filters.search);
    const debounced = useDebouncedValue(search, 300);
    useEffect(() => {
        dispatch(setFilters({search: debounced}));
    }, [debounced, dispatch]);
    return <div className="filters"><label className="search">Search tickets<input type="search"
                                                                                   placeholder="Search title or description…"
                                                                                   value={search}
                                                                                   onChange={e => setSearch(e.target.value)}/></label>
        <label>Status<select value={filters.status}
                             onChange={e => dispatch(setFilters({status: e.target.value as TicketStatus | ''}))}>
            <option value="">All statuses</option>
            <option value="open">Open</option>
            <option value="in_progress">In progress</option>
            <option value="resolved">Resolved</option>
        </select></label>
        <label>Priority<select value={filters.priority}
                               onChange={e => dispatch(setFilters({priority: e.target.value as TicketPriority | ''}))}>
            <option value="">All priorities</option>
            {['low', 'medium', 'high', 'urgent'].map(p => <option key={p}>{p}</option>)}</select></label>
        <label>Assignee<select value={filters.assignee}
                               onChange={e => dispatch(setFilters({assignee: e.target.value}))}>
            <option value="">Everyone</option>
            <option value="unassigned">Unassigned</option>
            {agents.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></label>
        <button type="button" className="text-button" onClick={() => {
            setSearch('');
            dispatch(clearFilters());
        }}>Clear
        </button>
    </div>;
}
