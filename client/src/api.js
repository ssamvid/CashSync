// Calls the Express API. Throws an error with the server's message when something is wrong.
export async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body && { 'content-type': 'application/json' },
    body: body && JSON.stringify(body),
  }).catch(() => { throw new Error('Cannot reach CashSync. Check your connection and try again'); });
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    const error = new Error(data?.error ?? 'Something went wrong. Try again');
    error.status = res.status;
    throw error;
  }
  return data;
}
