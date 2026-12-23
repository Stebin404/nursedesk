import useData from '../useData.js';

const STATUSES = ['available', 'occupied', 'cleaning'];

export default function Rooms({ isHead }) {
  const { data, error, send } = useData('/rooms');

  const addRoom = async (e) => {
    e.preventDefault();
    const form = e.target;
    if (await send('/rooms', 'POST', Object.fromEntries(new FormData(form)))) form.reset();
  };

  return (
    <section>
      {isHead && (
        <form onSubmit={addRoom}>
          <input name="number" placeholder="Room number" required />
          <button>Add room</button>
        </form>
      )}
      {error && <p className="error">{error}</p>}
      <div className="grid">
        {data.map((room) => (
          <div key={room._id} className={`card ${room.status}`}>
            <strong>Room {room.number}</strong>
            <select
              value={room.status}
              onChange={(e) => send(`/rooms/${room._id}`, 'PATCH', { status: e.target.value })}
            >
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
        ))}
      </div>
    </section>
  );
}
