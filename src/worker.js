// Entry point Cloudflare Worker untuk Susun Ayat (Static Assets + API Login Google & Progres KV)
import { onRequestGet as configGet } from "../functions/api/config.js";
import { onRequestPost as loginPost } from "../functions/api/login.js";
import { onRequestGet as meGet, onRequestPost as mePost } from "../functions/api/me.js";
import { onRequestGet as progGet, onRequestPut as progPut } from "../functions/api/progress.js";

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const p = url.pathname;
    const m = request.method;
    const arg = { request, env, ctx };

    if (p === "/api/config" && m === "GET") return configGet(arg);
    if (p === "/api/login" && m === "POST") return loginPost(arg);
    if (p === "/api/me" && m === "GET") return meGet(arg);
    if (p === "/api/me" && m === "POST") return mePost(arg);
    if (p === "/api/progress" && m === "GET") return progGet(arg);
    if (p === "/api/progress" && m === "PUT") return progPut(arg);

    return env.ASSETS.fetch(request);
  },
};
