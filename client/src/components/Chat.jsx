import { useState } from 'react';
import { api } from '../api.js';

export default function Chat() {
  const [messages, setMessages] = useState([
    { from: 'bot', text: 'Ask me about tasks, free rooms, leave or a contact number.' },
  ]);
  const add = (from, text) => setMessages((list) => [...list, { from, text }]);

  const ask = async (e) => {
    e.preventDefault();
    const form = e.target;
    const message = form.message.value.trim();
    if (!message) return;
    form.reset();
    add('you', message);
    try {
      const { reply } = await api('/chat', 'POST', { message });
      add('bot', reply);
    } catch (err) {
      add('bot', err.message);
    }
  };

  return (
    <section>
      <div className="chat">
        {messages.map((m, i) => <p key={i} className={m.from}>{m.text}</p>)}
      </div>
      <form onSubmit={ask}>
        <input name="message" placeholder="e.g. free rooms" maxLength="200" />
        <button>Send</button>
      </form>
    </section>
  );
}
