import { useState } from 'react';
import useData from '../useData.js';

export default function Leaves({ isHead }) {
  const { data, error, send } = useData('/leaves');
  const [message, setMessage] = useState('');

  const request = async (e) => {
    e.preventDefault();
    const form = e.target;
    if (await send('/leaves', 'POST', Object.fromEntries(new FormData(form)))) form.reset();
  };

  const decide = async (id, status) => {
    const result = await send(`/leaves/${id}`, 'PATCH', { status });
    if (result?.allotment) {
      const { reassigned, unassigned } = result.allotment;
      setMessage(`Tasks reassigned: ${reassigned}. Left unassigned: ${unassigned}.`);
    }
  };

  return (
    <section>
      {!isHead && (
        <form onSubmit={request}>
          <label>From <input name="from" type="date" required /></label>
          <label>To <input name="to" type="date" required /></label>
          <input name="reason" placeholder="Reason" />
          <button>Request leave</button>
        </form>
      )}
      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message}</p>}
      <table>
        <thead>
          <tr><th>Nurse</th><th>From</th><th>To</th><th>Reason</th><th>Status</th><th></th></tr>
        </thead>
        <tbody>
          {data.map((l) => (
            <tr key={l._id}>
              <td>{l.nurse?.name}</td>
              <td>{l.from}</td>
              <td>{l.to}</td>
              <td>{l.reason}</td>
              <td>{l.status}</td>
              <td>
                {isHead && l.status === 'pending' && (
                  <>
                    <button onClick={() => decide(l._id, 'approved')}>Approve</button>{' '}
                    <button onClick={() => decide(l._id, 'rejected')}>Reject</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {data.length === 0 && <p>No leave requests.</p>}
    </section>
  );
}
