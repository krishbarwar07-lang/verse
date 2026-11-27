/*
 * VerseAPI — tiny wrapper around fetch() for talking to the server.
 * Every function returns a Promise. On failure it throws an Error whose
 * message is safe to show to the reader, and whose .status is the HTTP code
 * (0 means the server couldn't be reached at all).
 */
window.VerseAPI = (() => {
  async function call(method, url, body) {
    const options = { method, credentials: 'same-origin', headers: {} };
    if (body !== undefined) {
      options.headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(body);
    }
    let res;
    try {
      res = await fetch('/api' + url, options);
    } catch {
      const err = new Error('couldn’t reach the server — check your connection');
      err.status = 0;
      throw err;
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || `request failed (${res.status})`);
      err.status = res.status;
      throw err;
    }
    return data;
  }

  const enc = encodeURIComponent;
  return {
    me:          ()                            => call('GET', '/me'),
    updateMe:    (favThemes)                   => call('PUT', '/me', { favThemes }),
    signup:      (username, password, favThemes) => call('POST', '/signup', { username, password, favThemes }),
    login:       (username, password)          => call('POST', '/login', { username, password }),
    logout:      ()                            => call('POST', '/logout', {}),
    markRead:    (poemId)                      => call('PUT', `/reads/${enc(poemId)}`, {}),
    setRating:   (poemId, rating)              => call('PUT', `/reads/${enc(poemId)}`, { rating }),
    importReads: (reads)                       => call('POST', '/me/import', { reads }),
    poems:       ()                            => call('GET', '/poems'),
    createPoem:  (poem)                        => call('POST', '/poems', poem),
    updatePoem:  (id, poem)                    => call('PUT', `/poems/${enc(id)}`, poem),
    deletePoem:  (id)                          => call('DELETE', `/poems/${enc(id)}`),
    users:       ()                            => call('GET', '/users'),
    profile:     (username)                    => call('GET', `/users/${enc(username)}`)
  };
})();
