import { useState } from 'react';
import { api } from '../api.js';

export default function Login({ onLogin }) {
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    const form = Object.fromEntries(new FormData(e.target));
    try {
      onLogin(await api(`/auth/${isNew ? 'register' : 'login'}`, 'POST', form));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="login">
      <h1>NurseDesk</h1>
      <form onSubmit={submit}>
        {isNew && <input name="name" placeholder="Full name" required />}
        {isNew && <input name="phone" placeholder="Phone number" />}
        <input name="email" type="email" placeholder="Email" required />
        <input name="password" type="password" placeholder="Password" minLength="6" required />
        <button>{isNew ? 'Register' : 'Log in'}</button>
      </form>
      {error && <p className="error">{error}</p>}
      <button className="link" onClick={() => setIsNew(!isNew)}>
        {isNew ? 'Already registered? Log in' : 'New nurse? Register'}
      </button>
    </main>
  );
}
