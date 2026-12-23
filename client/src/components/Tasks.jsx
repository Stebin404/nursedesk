import useData from '../useData.js';

function NewTask({ send }) {
  const rooms = useData('/rooms').data;
  const nurses = useData('/users/nurses').data;

  const submit = async (e) => {
    e.preventDefault();
    const form = e.target;
    if (await send('/tasks', 'POST', Object.fromEntries(new FormData(form)))) form.reset();
  };

  return (
    <form onSubmit={submit}>
      <input name="title" placeholder="Task" required />
      <select name="room" required>
        <option value="">Room</option>
        {rooms.map((r) => <option key={r._id} value={r._id}>{r.number}</option>)}
      </select>
      <select name="assignedTo" required>
        <option value="">Nurse</option>
        {nurses.map((n) => <option key={n._id} value={n._id}>{n.name}</option>)}
      </select>
      <input name="date" type="date" required />
      <button>Assign</button>
    </form>
  );
}

export default function Tasks({ isHead }) {
  const { data, error, send } = useData('/tasks');

  return (
    <section>
      {isHead && <NewTask send={send} />}
      {error && <p className="error">{error}</p>}
      <table>
        <thead>
          <tr><th>Date</th><th>Task</th><th>Room</th><th>Nurse</th><th>Status</th><th></th></tr>
        </thead>
        <tbody>
          {data.map((t) => (
            <tr key={t._id}>
              <td>{t.date}</td>
              <td>{t.title}{t.history.length > 0 && <small> (reassigned)</small>}</td>
              <td>{t.room?.number}</td>
              <td>{t.assignedTo?.name || '-'}</td>
              <td className={t.status}>{t.status}</td>
              <td>
                {t.status === 'pending' && (
                  <button onClick={() => send(`/tasks/${t._id}`, 'PATCH', { status: 'done' })}>Done</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {data.length === 0 && <p>No tasks yet.</p>}
    </section>
  );
}
