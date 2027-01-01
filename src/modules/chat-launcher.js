/* Loads the chat UI (marked, DOMPurify, highlight.js) only when it is first needed. */
let api = null, loading = null;
async function load() { if (api) return api; if (!loading) loading = import("./chat.js").then((m) => (api = m.createChat())); return loading; }
export function initChatLauncher() {
  document.addEventListener("click", async (e) => { if (e.target.closest("[data-open-ai]")) { e.preventDefault(); (await load()).open(); } });
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 3000));
  idle(() => import("./chat.js"), { timeout: 6000 }); // warm the chunk
}
