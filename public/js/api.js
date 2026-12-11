const API = {
    base: '/api',
    token() { return localStorage.getItem('token'); },
    user() {
      const u = localStorage.getItem('user');
      return u ? JSON.parse(u) : null;
    },
    setAuth(token, user) {
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
    },
    clearAuth() {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    },
    async request(path, options = {}) {
      const headers = { 'Content-Type': 'application/json',
  ...(options.headers || {}) };
      const t = this.token();
      if (t) headers['Authorization'] = 'Bearer ' + t;
      const res = await fetch(this.base + path, { ...options, headers });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Ошибка запроса');
      return data;
    },
    get(p) { return this.request(p); },
    post(p, body) { return this.request(p, { method: 'POST', body:
  JSON.stringify(body) }); },
    put(p, body) { return this.request(p, { method: 'PUT', body:
  JSON.stringify(body) }); },
    del(p) { return this.request(p, { method: 'DELETE' }); }
  };


  