import { useState } from 'react';
import useData from '../useData.js';

export default function Contacts({ isHead }) {
  const { data, error, send } = useData('/contacts');
  const [search, setSearch] = useState('');
  const shown = data.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));

  const add = async (e) => {
    e.preventDefault();
    const form = e.target;
    if (await send('/contacts', 'POST', Object.fromEntries(new FormData(form)))) form.reset();
  };

  return (
    <section>
      {isHead && (
        <form onSubmit={add}>
          <input name="name" placeholder="Name" required />
          <select name="role">
            <option value="doctor">doctor</option>
            <option value="nurse">nurse</option>
          </select>
          <input name="phone" placeholder="Phone number" required />
          <button>Add contact</button>
        </form>
      )}
      <input placeholder="Search by name" value={search} onChange={(e) => setSearch(e.target.value)} />
      {error && <p className="error">{error}</p>}
      <table>
        <thead>
          <tr><th>Name</th><th>Role</th><th>Phone</th></tr>
        </thead>
        <tbody>
          {shown.map((c) => (
            <tr key={c._id}><td>{c.name}</td><td>{c.role}</td><td>{c.phone}</td></tr>
          ))}
        </tbody>
      </table>
      {shown.length === 0 && <p>No contacts found.</p>}
    </section>
  );
}
