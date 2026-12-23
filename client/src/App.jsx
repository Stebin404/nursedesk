import { useState } from 'react';
import { getSession, setSession } from './api.js';
import Login from './components/Login.jsx';
import Tasks from './components/Tasks.jsx';
import Rooms from './components/Rooms.jsx';
import Leaves from './components/Leaves.jsx';
import Contacts from './components/Contacts.jsx';
import Chat from './components/Chat.jsx';

const TABS = { Tasks, Rooms, Leave: Leaves, Contacts, Assistant: Chat };

export default function App() {
  const [session, update] = useState(getSession);
  const [tab, setTab] = useState('Tasks');

  const save = (value) => {
    setSession(value);
    update(value);
    setTab('Tasks');
  };

  if (!session) return <Login onLogin={save} />;

  const Page = TABS[tab];
  return (
    <main>
      <header>
        <h1>NurseDesk</h1>
        <span>
          {session.user.name} ({session.user.role === 'head' ? 'Head nurse' : 'Nurse'})
        </span>
        <button onClick={() => save(null)}>Log out</button>
      </header>
      <nav>
        {Object.keys(TABS).map((name) => (
          <button key={name} className={name === tab ? 'active' : ''} onClick={() => setTab(name)}>
            {name}
          </button>
        ))}
      </nav>
      <Page isHead={session.user.role === 'head'} />
    </main>
  );
}
