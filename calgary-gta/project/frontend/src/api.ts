const BASE = import.meta.env.VITE_API_BASE ?? "/api";
export const api = {
  async post(path: string, body: unknown) {
    const r = await fetch(BASE + path, { method: "POST", credentials: "include",
      headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error(`api ${path} ${r.status}`);
    return r.json().catch(() => ({}));
  },
  async get(path: string) {
    const r = await fetch(BASE + path, { credentials: "include" });
    if (!r.ok) throw new Error(`api ${path} ${r.status}`);
    return r.json();
  },
};
