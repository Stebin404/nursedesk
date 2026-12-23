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

module.exports = { call, check };
