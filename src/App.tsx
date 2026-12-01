import {useEffect, useState} from 'react';
import {useAppDispatch, useAppSelector} from './app/hooks';
import {useTheme} from './app/Theme';
import {loadInitialData, selectStatusCounts, selectVisibleTicketIds} from './features/ticketsSlice';
import {TicketCard} from './components/TicketCard';
import {CreateTicket} from './components/CreateTicket';
import {Filters} from './components/Filters';

function LastSynced() {
    const last = useAppSelector(s => s.tickets.lastSynced);
    const [now, setNow] = useState(Date.now());
    useEffect(() => {
        const id = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(id);
    }, []);
    return <span
        className="sync">{last === null ? 'Not synced yet' : `Last synced ${Math.max(0, Math.floor((now - last) / 1000))} seconds ago`}</span>;
}

export default function App() {
    const dispatch = useAppDispatch();
    const {theme, toggle} = useTheme();
    const status = useAppSelector(s => s.tickets.status);
    const error = useAppSelector(s => s.tickets.error);
    const ids = useAppSelector(selectVisibleTicketIds);
    const counts = useAppSelector(selectStatusCounts);
    useEffect(() => {
        void dispatch(loadInitialData());
    }, [dispatch]);
    return <>
        <header className="header"><a className="brand" href="./"><span className="brand-icon">↗</span>Desk<span
            className="brand-sub">/ SUPPORT WORKSPACE</span></a>
            <div className="header-actions"><LastSynced/>
                <button type="button" onClick={toggle}
                        aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}>{theme === 'light' ? '☾ Dark' : '☀ Light'}</button>
            </div>
        </header>
        <main>
            <div className="intro">
                <div className="eyebrow">YOUR TEAM'S DAILY VIEW</div>
                <h1>A clearer queue.<br/><span>A better day.</span></h1><p>Keep every request moving, from first hello
                to resolved.</p></div>
            {status === 'idle' || status === 'loading' ? <section className="state" role="status">
                <div className="spinner"/>
                Loading your workspace…</section> : status === 'error' ?
                <section className="state" role="alert"><h2>We couldn’t load your workspace.</h2><p>{error}</p>
                    <button className="primary" onClick={() => {
                        void dispatch(loadInitialData());
                    }}>Retry
                    </button>
                </section> : <>
                    <section className="summary" aria-label="Ticket summary">
                        <div><span className="dot open"/><span>Open</span><strong>{counts.open}</strong></div>
                        <div><span
                            className="dot progress"/><span>In progress</span><strong>{counts.in_progress}</strong>
                        </div>
                        <div><span className="dot resolved"/><span>Resolved</span><strong>{counts.resolved}</strong>
                        </div>
                    </section>
                    <div className="workspace">
                        <section className="queue">
                            <div className="section-heading"><h2>Ticket queue</h2>
                                <span>{ids.length} {ids.length === 1 ? 'ticket' : 'tickets'}</span></div>
                            <Filters/>{ids.length ?
                            <div className="ticket-grid">{ids.map(id => <TicketCard key={id} id={id}/>)}</div> :
                            <div className="state"><h3>Nothing in this view.</h3><p>Try clearing your filters or create
                                a new ticket.</p></div>}</section>
                        <CreateTicket/></div>
                </>}</main>
        <footer>ONE REQUEST AT A TIME. <span>Support Ticket Desk</span></footer>
    </>;
}
