const { call, check } = require('./test-helper');

const checkResponse = (name, res, expected) => {
  check(name, res.status === expected, res.data);
  return res.data;
};

const run = async () => {
  const head = checkResponse('Head login', await call('POST', '/auth/login', {
    email: process.env.HEAD_EMAIL,
    password: process.env.HEAD_PASSWORD,
  }), 200);

  const nurse = checkResponse('Nurse login', await call('POST', '/auth/login', {
    email: 'asha@example.com',
    password: 'nurse123',
  }), 200);

  checkResponse('No token is blocked', await call('GET', '/rooms'), 401);
  checkResponse('Nurse cannot create rooms', await call('POST', '/rooms', { number: '999' }, nurse.token), 403);

  const rooms = checkResponse('List rooms', await call('GET', '/rooms', null, head.token), 200);
  const room = rooms.find((r) => r.number === '101')
    || checkResponse('Create room', await call('POST', '/rooms', { number: '101' }, head.token), 201);

  const task = checkResponse('Create task', await call('POST', '/tasks', {
    title: 'Check vitals',
    room: room._id,
    assignedTo: nurse.user.id,
    date: '2026-12-26',
  }, head.token), 201);

  checkResponse('Nurse completes task', await call('PATCH', `/tasks/${task._id}`, { status: 'done' }, nurse.token), 200);
  checkResponse('Missing fields rejected', await call('POST', '/tasks', {}, head.token), 400);
};

run().catch((err) => {
  console.error('Test failed:', err.message);
  process.exit(1);
});