/** Calls the website's public API from the browser. Throws an Error with a readable message. */
export async function postWeb<T = unknown>(path: string, body: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api/public/web/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error('We could not reach the server. Please check your connection and try again.');
  }
  if (response.status === 404) throw new Error('This is a demo: forms and orders are not saved yet.');
  if (response.status === 429) throw new Error('Too many tries. Please wait a minute and try again.');
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.detail || 'Something went wrong. Please try again.');
  return data as T;
}
