require('dotenv').config();

const call = async (method, path, body, token) => {
  const res = await fetch(`http://localhost:5000/api${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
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
  const { data: head } = await call('POST', '/auth/login', {
    email: process.env.HEAD_EMAIL,
    password: process.env.HEAD_PASSWORD,
  });
  const newNurse = async (name) =>
    (await call('POST', '/auth/register', {
      name,
      email: `${name}${Date.now()}@example.com`,
      password: 'nurse123',
    })).data;
  const away = await newNurse('away');
  await newNurse('cover');

  const date = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
  const { data: rooms } = await call('GET', '/rooms', null, head.token);
  const taskBody = { title: 'Leave test', room: rooms[0]._id, assignedTo: away.user.id, date };

  await call('POST', '/tasks', taskBody, head.token);
  const leave = await call('POST', '/leaves', { from: date, to: date }, away.token);
  check('Nurse requests leave', leave.status === 201, leave.data);

  const decision = await call('PATCH', `/leaves/${leave.data._id}`, { status: 'approved' }, head.token);
  check('Task is reassigned', decision.data.allotment?.reassigned === 1, decision.data);

  const again = await call('PATCH', `/leaves/${leave.data._id}`, { status: 'approved' }, head.token);
  check('Cannot approve twice', again.status === 409, again.data);

  const blocked = await call('POST', '/tasks', taskBody, head.token);
  check('No task for nurse on leave', blocked.status === 409, blocked.data);
};

run().catch((err) => {
  console.error('Test failed:', err.message);
  process.exit(1);
});