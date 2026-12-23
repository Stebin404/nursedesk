export const getSession = () => {
  try {
    return JSON.parse(localStorage.getItem('session'));
  } catch {
    return null;
  }
};

export const setSession = (session) => {
  if (session) localStorage.setItem('session', JSON.stringify(session));
  else localStorage.removeItem('session');
};

export const api = async (path, method = 'GET', body) => {
  const token = getSession()?.token;
  const res = await fetch(`/api${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));

  // An expired token sends the user back to the login page
  if (res.status === 401 && token) {
    setSession(null);
    window.location.reload();
  }
  if (!res.ok) throw new Error(data.message || 'Cannot reach the server');
  return data;
};
