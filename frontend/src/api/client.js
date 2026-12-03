const cookie = name => document.cookie.split('; ').find(c => c.startsWith(`${name}=`))?.slice(name.length + 1);

// Django REST Framework nests its messages, so find the first one
const firstMessage = data => {
  if (typeof data === 'string') return data;
  if (data && typeof data === 'object') return Object.values(data).map(firstMessage).find(Boolean);
};

async function request(method, path, body) {
  let res;
  try {
    res = await fetch(`/api/${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', 'X-CSRFToken': cookie('csrftoken') ?? '' },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error("Can't reach the server. Check your connection and try again.");
  }
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) throw new Error((res.status < 500 && firstMessage(data)) || 'Something went wrong. Please try again.');
  return data;
}

export const api = {
  me: () => request('GET', 'auth/me'),
  login: details => request('POST', 'auth/login', details),
  register: details => request('POST', 'auth/register', details),
  logout: () => request('POST', 'auth/logout'),
  places: () => request('GET', 'places'),
  search: query => request('GET', `rides/search?${new URLSearchParams(query)}`),
  offer: ride => request('POST', 'rides', ride),
  cancelRide: id => request('DELETE', `rides/${id}`),
  book: (id, stops) => request('POST', `rides/${id}/book`, stops),
  cancelBooking: id => request('DELETE', `bookings/${id}`),
  trips: () => request('GET', 'trips'),
};
