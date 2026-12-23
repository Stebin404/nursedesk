require('dotenv').config();

const BASE = 'http://localhost:5000/api';

const call = async (method, path, body, token) => {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
};

const check = (name, res, expected) => {
  const ok = res.status === expected;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name} (${res.status})`);
  if (!ok) {
    console.log(res.data);
    process.exit(1);
  }
  return res.data;
};

const run = async () => {
  const head = check('Head login', await call('POST', '/auth/login', {
    email: process.env.HEAD_EMAIL,
    password: process.env.HEAD_PASSWORD,
  }), 200);

  const nurse = check('Nurse login', await call('POST', '/auth/login', {
    email: 'asha@example.com',
    password: 'nurse123',
  }), 200);

  check('No token is blocked', await call('GET', '/rooms'), 401);
  check('Nurse cannot create rooms', await call('POST', '/rooms', { number: '999' }, nurse.token), 403);

  const rooms = check('List rooms', await call('GET', '/rooms', null, head.token), 200);
  const room = rooms.find((r) => r.number === '101')
    || check('Create room', await call('POST', '/rooms', { number: '101' }, head.token), 201);

  const task = check('Create task', await call('POST', '/tasks', {
    title: 'Check vitals',
    room: room._id,
    assignedTo: nurse.user.id,
    date: '2026-12-26',
  }, head.token), 201);

  check('Nurse completes task', await call('PATCH', `/tasks/${task._id}`, { status: 'done' }, nurse.token), 200);
  check('Missing fields rejected', await call('POST', '/tasks', {}, head.token), 400);
};

run().catch((err) => {
  console.error('Test failed:', err.message);
  process.exit(1);
});