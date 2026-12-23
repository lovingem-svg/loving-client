// The support forum. Questions live on the Loving Client server. Whoever asks gets a private link, kept in this browser.
'use strict';
const API = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? 'http://127.0.0.1:8799/api/forum' : 'https://loving-client-source-production.up.railway.app/api/forum';
const app = document.getElementById('app'), opened = Date.now();
const S = { topic: '', q: '', page: 0, topics: ['Help', 'Bug', 'Idea', 'Account', 'Other'] };
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mine = () => { try { return JSON.parse(localStorage.getItem('loving-questions') || '{}'); } catch { return {}; } };
const keep = (id, key) => { try { const m = mine(); m[id] = key; localStorage.setItem('loving-questions', JSON.stringify(m)); } catch { /* private window: the link still works */ } };
const ago = t => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : m < 43200 ? `${Math.round(m / 1440)} days ago` : new Date(t).toLocaleDateString(); };
const status = p => (p.status === 'open' ? '<span class="tag">Waiting for an answer</span>' : p.status === 'closed' ? '<span class="tag ok">Closed</span>' : '<span class="tag ok">Answered</span>');

/** The server naps when nobody uses it. Then the first answer takes a little, so say that instead of showing an error. */
async function api(path, body) {
  const slow = setTimeout(() => { const l = document.querySelector('[data-wait]'); if (l) l.textContent = 'The server was asleep and is waking up. This takes up to a minute…'; }, 2500);
  try {
    for (let i = 0; ; i++) {
      try {
        const r = await fetch(API + path, { ...(body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(45000) });
        const j = await r.json().catch(() => null); if (j?.ok) return j; if (j?.error) throw Object.assign(new Error(j.error), { said: true }); if (r.status === 429) throw Object.assign(new Error('That was a lot in a short time. Wait a few minutes and try again.'), { said: true }); throw new Error('no answer');
      } catch (e) { if (e.said) throw e; if (i >= (body ? 0 : 2)) throw new Error("The forum isn't reachable right now. Try again in a minute, or write to lovingclient@hotmail.com."); await new Promise(r => setTimeout(r, 4000)); }
    }
  } finally { clearTimeout(slow); }
}
const waiting = t => { app.innerHTML = `<p class="empty" data-wait>${t}</p>`; };
const problem = e => { app.innerHTML = `<p class="empty">${esc(e.message)}</p><button class="button secondary" data-go="">Try again</button>`; };

async function list() {
  waiting('Loading questions…'); let r; try { r = await api(`?topic=${encodeURIComponent(S.topic)}&q=${encodeURIComponent(S.q)}&page=${S.page}`); } catch (e) { return problem(e); }
  if (location.hash && location.hash !== '#') return; const m = mine();
  app.innerHTML = `<form class="sup-bar" id="find" role="search"><input type="search" name="q" maxlength="60" value="${esc(S.q)}" placeholder="Search questions" aria-label="Search questions"><button class="button secondary">Search</button><button type="button" class="button primary" data-go="ask">Ask a question</button></form>
    <div class="chips" role="group" aria-label="Topic">${['', ...S.topics].map(t => `<button data-topic="${t}" aria-pressed="${S.topic === t}">${t || 'All'}</button>`).join('')}</div>
    <div class="qs">${r.posts.map(p => `<button class="q" data-go="${p.id}"><b>${esc(p.title)}</b>${p.pinned ? '<span class="tag">Pinned</span>' : ''}${status(p)}<span>${esc(p.topic)} · ${esc(p.nick)}${m[p.id] ? ' (you)' : ''} · ${ago(p.at)}${p.replies ? ` · ${p.replies} ${p.replies === 1 ? 'answer' : 'answers'}` : ''}</span></button>`).join('') || `<p class="empty">${S.q || S.topic ? 'Nothing found. Try other words, or ask it yourself.' : 'No questions yet. Be the first!'}</p>`}</div>
    ${r.total > 25 ? `<div class="sup-bar" style="margin-top:18px">${S.page ? '<button class="button secondary" data-page="-1">Newer</button>' : ''}${(S.page + 1) * 25 < r.total ? '<button class="button secondary" data-page="1">Older</button>' : ''}</div>` : ''}
    ${Object.keys(m).length ? `<p class="note" style="margin-top:22px">Your questions: ${Object.entries(m).slice(-8).map(([id]) => `<a class="lnk" href="#${esc(id)}">#${esc(id)}</a>`).join(', ')}</p>` : ''}`;
}
function ask() {
  app.innerHTML = `<button class="button secondary" data-go="">← All questions</button><form id="ask" novalidate>
    <div class="two"><div><label for="f-nick">Nickname</label><input id="f-nick" name="nick" maxlength="24" autocomplete="off" placeholder="Not your real name"></div><div><label for="f-topic">What is it about?</label><select id="f-topic" name="topic">${S.topics.map(t => `<option>${t}</option>`).join('')}</select></div></div>
    <label for="f-title">Your question in one line</label><input id="f-title" name="title" maxlength="100" placeholder="Minecraft closes when I join a server">
    <label for="f-body">Tell us more</label><textarea id="f-body" name="body" maxlength="3000" placeholder="What did you do, what happened, and which Minecraft version?"></textarea>
    <div class="hp" aria-hidden="true"><label>Website <input name="website" tabindex="-1" autocomplete="off"></label></div>
    <p class="err" id="err" role="alert"></p><button class="button primary">Send my question</button></form>`;
  document.getElementById('f-nick').focus();
}
async function one(id, key) {
  if (key) { keep(id, key); history.replaceState(null, '', '#' + id); } key ||= mine()[id]; waiting('Loading…'); let r; try { r = await api(`/${id}${key ? `?key=${encodeURIComponent(key)}` : ''}`); } catch (e) { return problem(e); }
  const p = r.post; const link = r.mine ? `${location.origin}${location.pathname}#${p.id}.${key}` : '';
  app.innerHTML = `<button class="button secondary" data-go="">← All questions</button><h2 style="font-size:clamp(24px,4vw,34px);letter-spacing:-1px;margin:22px 0 10px;overflow-wrap:anywhere">${esc(p.title)}</h2><div>${status(p)}<span class="meta">${esc(p.topic)}</span></div>
    ${p.shown ? '' : '<p class="keep">Only you can see this for now. The team looks at it first, because it has a link in it or because every question gets checked.</p>'}
    <div class="msg"><span class="meta"><b style="color:var(--ink)">${esc(p.nick)}</b> · ${ago(p.at)}</span><p>${esc(p.body)}</p></div>
    ${p.list.map(x => `<div class="msg ${x.staff ? 'team' : ''}"><span class="meta"><b style="color:${x.staff ? 'var(--rose-dark)' : 'var(--ink)'}">${esc(x.nick)}</b>${x.staff ? ' · team' : ''} · ${ago(x.at)}</span><p>${esc(x.body)}</p></div>`).join('')}
    ${r.mine ? `<div class="keep">This is your question. To open it on another device, keep this private link. Whoever has it can write here as you.<input readonly value="${esc(link)}" aria-label="Private link" onclick="this.select()"></div>${p.status === 'closed' ? '' : `<form id="reply" data-id="${p.id}"><label for="f-more">Add something</label><textarea id="f-more" name="body" maxlength="3000" style="min-height:100px"></textarea><p class="err" id="err" role="alert"></p><button class="button primary">Send</button></form>`}` : `<p class="note">Do you have the same problem? <a class="lnk" href="#ask">Ask your own question</a>, so we can help with yours too.</p>`}`;
}
function show() { const h = decodeURIComponent(location.hash.slice(1)); const m = /^(\d+)(?:\.([a-f0-9]{24}))?$/.exec(h); if (h === 'ask') ask(); else if (m) one(m[1], m[2]); else list(); }

document.addEventListener('click', e => {
  const b = e.target.closest('[data-go],[data-topic],[data-page]'); if (!b) return;
  if (b.dataset.go != null) { if (location.hash.slice(1) === b.dataset.go) show(); else if (b.dataset.go) location.hash = b.dataset.go; else { history.pushState(null, '', location.pathname); show(); } window.scrollTo(0, 0); }
  else if (b.dataset.topic != null) { S.topic = b.dataset.topic; S.page = 0; list(); } else { S.page += Number(b.dataset.page); list(); }
});
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, d = Object.fromEntries(new FormData(f)); if (f.id === 'find') { S.q = d.q.trim(); S.page = 0; return list(); }
  const b = f.querySelector('button:last-of-type'), err = document.getElementById('err'), was = b.textContent; b.disabled = true; b.textContent = 'Sending…'; err.textContent = '';
  try {
    if (f.id === 'ask') { const r = await api('', { ...d, t: Date.now() - opened }); keep(r.id, r.key); location.hash = r.id; }
    else { await api(`/${f.dataset.id}/reply`, { body: d.body, key: mine()[f.dataset.id] }); one(f.dataset.id); }
  } catch (x) { err.textContent = x.message; b.disabled = false; b.textContent = was; }
});
addEventListener('hashchange', show); addEventListener('popstate', () => { if (!location.hash) show(); });
document.getElementById('year').textContent = new Date().getFullYear();
{ const m = document.querySelector('.menu'), n = document.querySelector('.nav nav'); m.addEventListener('click', () => m.setAttribute('aria-expanded', String(n.classList.toggle('open')))); }
show();
