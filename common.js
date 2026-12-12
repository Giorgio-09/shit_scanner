// Shared helpers: history storage (kept only in this browser), save button, toast, nav.
(function(){
  const KEY = "scanner.history.v1";

  function load(){
    try { const v = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(v) ? v : []; }
    catch (e) { return []; }
  }
  function write(list){
    try { localStorage.setItem(KEY, JSON.stringify(list)); return true; }
    catch (e) { return false; }
  }
  function add(entry){
    const list = load();
    const e = Object.assign({id: Date.now().toString(36) + Math.random().toString(36).slice(2,6), ts: new Date().toISOString()}, entry);
    list.push(e);
    return write(list) ? e : null;
  }
  function remove(id){ return write(load().filter(e => e.id !== id)); }
  function clear(){ return write([]); }
  function avg(kind, days){
    const since = Date.now() - days*864e5;
    const xs = load().filter(e => e.kind === kind && new Date(e.ts).getTime() >= since).map(e => e.score);
    return xs.length ? Math.round(xs.reduce((a,b)=>a+b,0)/xs.length) : null;
  }

  let toastTimer;
  function toast(msg){
    let el = document.getElementById("toast");
    if (!el){ el = document.createElement("div"); el.id = "toast"; el.className = "toast"; el.setAttribute("role","status"); document.body.appendChild(el); }
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
  }

  function tone(v){ return v >= 75 ? "var(--good)" : v >= 50 ? "var(--warn)" : "var(--bad)"; }

  function rgb2hsl(r,g,b){
    r/=255; g/=255; b/=255;
    const mx = Math.max(r,g,b), mn = Math.min(r,g,b), l = (mx+mn)/2;
    if (mx === mn) return [0,0,l];
    const d = mx-mn, s = l > .5 ? d/(2-mx-mn) : d/(mx+mn);
    const h = mx === r ? (g-b)/d + (g<b?6:0) : mx === g ? (b-r)/d + 2 : (r-g)/d + 4;
    return [h*60, s, l];
  }

  // Wires the "Salva nello storico" button of a scoring page.
  // getEntry() returns {score, verdict, source, params:{label:value}, flags:[]}
  function bindSave(kind, getEntry){
    const btn = document.getElementById("save");
    const info = document.getElementById("save-info");
    const refresh = () => {
      if (!info) return;
      const a = avg(kind, 7);
      const n = load().filter(e => e.kind === kind).length;
      info.innerHTML = n
        ? `Media ultimi 7 giorni: <b>${a ?? "–"}</b> · ${n} ${n === 1 ? "analisi salvata" : "analisi salvate"} · <a href="storico.html">Storico</a>`
        : `Salva le analisi per vedere come cambiano nel tempo. Restano solo su questo dispositivo.`;
    };
    if (btn) btn.addEventListener("click", () => {
      const e = add(Object.assign({kind}, getEntry()));
      if (e) toast("Salvato nello storico"); else toast("Non riesco a salvare: il browser blocca l'archivio locale.");
      refresh();
    });
    refresh();
  }

  window.CS = {load, write, add, remove, clear, avg, toast, tone, rgb2hsl, bindSave};
})();
