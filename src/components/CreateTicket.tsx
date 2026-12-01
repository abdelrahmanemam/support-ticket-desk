import {type FormEvent, useState} from 'react';
import {useAppDispatch, useAppSelector} from '../app/hooks';
import {saveTicket} from '../features/ticketsSlice';
import type {TicketPriority} from '../types';

export function CreateTicket() {
    const dispatch = useAppDispatch();
    const agents = useAppSelector(s => s.agents);
    const busy = useAppSelector(s => s.tickets.creating);
    const error = useAppSelector(s => s.tickets.createError);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState<TicketPriority | ''>('');
    const [assignee, setAssignee] = useState('');
    const [touched, setTouched] = useState<Record<string, boolean>>({});
    const errors = {
        title: title.trim().length < 5 || title.trim().length > 80 ? 'Use 5–80 characters.' : '',
        description: !description.trim() ? 'Description is required.' : '',
        priority: !priority ? 'Choose a priority.' : ''
    };
    const invalid = !!(errors.title || errors.description || errors.priority);

    function touch(field: string) {
        setTouched(t => ({...t, [field]: true}));
    }

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (invalid || !priority || busy) return;
        const result = await dispatch(saveTicket({
            title: title.trim(),
            description: description.trim(),
            priority,
            assigneeId: assignee || null
        }));
        if (saveTicket.fulfilled.match(result)) {
            setTitle('');
            setDescription('');
            setPriority('');
            setAssignee('');
            setTouched({});
        }
    }

    return <aside className="create-panel">
        <div className="eyebrow">MAKE IT ACTIONABLE</div>
        <h2>New ticket</h2><p className="muted">A little context goes a long way.</p>
        <form onSubmit={e => {
            void submit(e);
        }} noValidate>
            <fieldset disabled={busy}>
                <label htmlFor="title">Title <span className="required">*</span></label><input id="title" value={title}
                                                                                               onChange={e => setTitle(e.target.value)}
                                                                                               onBlur={() => touch('title')}
                                                                                               aria-invalid={!!(touched.title && errors.title)}
                                                                                               aria-describedby="title-error"
                                                                                               placeholder="What needs attention?"/><small
                id="title-error" className="field-error">{touched.title && errors.title}</small>
                <label htmlFor="description">Description <span className="required">*</span></label><textarea
                id="description" rows={4} value={description} onChange={e => setDescription(e.target.value)}
                onBlur={() => touch('description')} aria-invalid={!!(touched.description && errors.description)}
                aria-describedby="description-error" placeholder="Share the details…"/><small id="description-error"
                                                                                              className="field-error">{touched.description && errors.description}</small>
                <label htmlFor="priority">Priority <span className="required">*</span></label><select id="priority"
                                                                                                      value={priority}
                                                                                                      onChange={e => setPriority(e.target.value as TicketPriority | '')}
                                                                                                      onBlur={() => touch('priority')}
                                                                                                      aria-invalid={!!(touched.priority && errors.priority)}
                                                                                                      aria-describedby="priority-error">
                <option value="">Choose priority</option>
                {['low', 'medium', 'high', 'urgent'].map(p => <option key={p} value={p}>{p}</option>)}</select><small
                id="priority-error" className="field-error">{touched.priority && errors.priority}</small>
                <label htmlFor="assignee">Assignee <span className="muted">(optional)</span></label><select
                id="assignee" value={assignee} onChange={e => setAssignee(e.target.value)}>
                <option value="">Unassigned</option>
                {agents.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
                <button className="primary create-button" disabled={invalid || busy}
                        type="submit">{busy ? 'Creating…' : '+ Create ticket'}</button>
            </fieldset>
            {error && <p role="alert" className="error">{error} Your draft is saved here. Try again.</p>}</form>
    </aside>;
}
