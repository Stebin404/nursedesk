require('dotenv').config();

const BASE = 'http://localhost:5000/api';

const post = async (path, body, token) => {
  const res = await fetch(BASE + path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
};

const check = (name, ok, info) => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`);
  if (!ok) {
    console.log(info);
    process.exit(1);
  }
};

const run = async () => {
  const { data: head } = await post('/auth/login', {
    email: process.env.HEAD_EMAIL,
    password: process.env.HEAD_PASSWORD,
  });

  const rooms = await post('/chat', { message: 'free rooms' }, head.token);
  check('Chatbot answers room query', rooms.status === 200 && /room/i.test(rooms.data.reply), rooms.data);

  const empty = await post('/chat', { message: '' }, head.token);
  check('Empty question rejected', empty.status === 400, empty.data);

  const bad = await post('/contacts', { name: 'Dr Test', role: 'doctor', phone: 'abc' }, head.token);
  check('Invalid phone rejected', bad.status === 400, bad.data);
};

run().catch((err) => {
  console.error('Test failed:', err.message);
  process.exit(1);
});
