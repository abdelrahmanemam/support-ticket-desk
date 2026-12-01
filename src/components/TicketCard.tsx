import {memo, useState} from 'react';
import {useAppDispatch, useAppSelector} from '../app/hooks';
import {changeTicket, dismissError, removeTicket, ticketSelectors} from '../features/ticketsSlice';
import type {TicketStatus} from '../types';

const dateFormat = new Intl.DateTimeFormat(undefined, {dateStyle: 'medium'});
export const TicketCard = memo(function TicketCard({id}: { id: string }) {
    const dispatch = useAppDispatch();
    const ticket = useAppSelector(s => ticketSelectors.selectById(s, id));
    const agents = useAppSelector(s => s.agents);
    const pending = useAppSelector(s => s.tickets.pending[id]);
    const error = useAppSelector(s => s.tickets.mutationErrors[id]);
    const [confirming, setConfirming] = useState(false);
    if (!ticket) return null;
    const assignee = agents.find(a => a.id === ticket.assigneeId);

    async function confirmDelete() {
        const result = await dispatch(removeTicket(id));
        if (removeTicket.rejected.match(result)) setConfirming(false);
    }

    return <article className="ticket">
        <div className="ticket-top"><span className={'priority ' + ticket.priority}>{ticket.priority}</span><span
            className="ticket-id">#{id.slice(0, 8)}</span></div>
        <h3>{ticket.title}</h3><p className="description">{ticket.description}</p>
        <div className="ticket-meta"><span>{assignee?.name ?? 'Unassigned'}</span>
            <time dateTime={ticket.createdAt}>{dateFormat.format(new Date(ticket.createdAt))}</time>
        </div>
        <div className="ticket-controls"><label>Status<select value={ticket.status} disabled={!!pending}
                                                              onChange={e => {
                                                                  void dispatch(changeTicket({
                                                                      id,
                                                                      patch: {status: e.target.value as TicketStatus}
                                                                  }));
                                                              }}>
            <option value="open">Open</option>
            <option value="in_progress">In progress</option>
            <option value="resolved">Resolved</option>
        </select></label>
            <label>Assignee<select value={ticket.assigneeId ?? ''} disabled={!!pending} onChange={e => {
                void dispatch(changeTicket({id, patch: {assigneeId: e.target.value || null}}));
            }}>
                <option value="">Unassigned</option>
                {agents.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></label></div>
        {pending &&
            <p role="status" className="muted">{pending.kind === 'delete' ? 'Deleting…' : 'Saving changes…'}</p>}
        {error && <div role="alert" className="error">{error}
            <button type="button" onClick={() => dispatch(dismissError(id))}>Dismiss</button>
        </div>}
        <div className="delete-area">{confirming ? <><span>Delete this ticket permanently?</span>
            <button type="button" className="danger" disabled={!!pending} onClick={() => {
                void confirmDelete();
            }}>Confirm delete
            </button>
            <button type="button" disabled={!!pending} onClick={() => setConfirming(false)}>Cancel</button>
        </> : <button type="button" className="text-button" disabled={!!pending}
                      onClick={() => setConfirming(true)}>Delete ticket</button>}</div>
    </article>;
});
