/* Book Bag - renderer */
'use strict';
pdfjsLib.GlobalWorkerOptions.workerSrc = '../vendor/pdf.worker.min.js';

// ---------- icons (Material paths) ----------
const P = {
  menu: 'M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z',
  home: 'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z',
  settings: 'M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.488.488 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z',
  add: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z',
  more: 'M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z',
  back: 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',
  left: 'M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z',
  right: 'M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z',
  search: 'M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
  folder: 'M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z',
  book: 'M21 5c-1.11-.35-2.33-.5-3.5-.5-1.95 0-4.05.4-5.5 1.5-1.45-1.1-3.55-1.5-5.5-1.5S2.45 4.9 1 6v14.65c0 .25.25.5.5.5.1 0 .15-.05.25-.05C3.1 20.45 5.05 20 6.5 20c1.95 0 4.05.4 5.5 1.5 1.35-.85 3.8-1.5 5.5-1.5 1.65 0 3.35.3 4.75 1.05.1.05.15.05.25.05.25 0 .5-.25.5-.5V6c-.6-.45-1.25-.75-2-1zm0 13.5c-1.1-.35-2.3-.5-3.5-.5-1.7 0-4.15.65-5.5 1.5V8c1.35-.85 3.8-1.5 5.5-1.5 1.2 0 2.4.15 3.5.5v11.5z',
  expand: 'M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z',
  link: 'M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z',
  trash: 'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z'
};
const icon = n => `<svg viewBox="0 0 24 24"><path d="${P[n]}"/></svg>`;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Google Classroom card colours
const PALETTE = ['#1a73e8', '#3367d6', '#00897b', '#546e7a', '#e8005f', '#0b8043', '#8e24aa', '#e37400', '#d93025', '#0097a7', '#5e35b1', '#455a64'];
const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

// ---------- state ----------
let settings, lib = { subjects: [], folder: '' };
let view = { type: 'home', subject: null };
let query = '';
let sideOpen = true;

const colorOf = name => (settings.colors && settings.colors[name]) || Art.accent(name, (settings.banners || {})[name]);
const displayTitle = () => {
  const n = (settings.userName || '').trim(), a = settings.appName || 'Book Bag';
  if (!n) return a;
  return /s$/i.test(n) ? `${n}' ${a}` : `${n}'s ${a}`;
};
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2600); }
const fmtSize = b => b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';

// ---------- modal helper ----------
function modal({ title, text, body, ok = 'OK', cancel = 'Cancel', onOpen, validate }) {
  return new Promise(resolve => {
    const root = $('#modalRoot');
    root.innerHTML = `<div class="scrim"><form class="dialog"><h3>${esc(title)}</h3>${text ? `<p class="sub">${text}</p>` : ''}<div id="mBody">${body || ''}</div>
      <div class="actions">${cancel ? `<button type="button" class="btn ghost" id="mCancel">${esc(cancel)}</button>` : ''}<button type="submit" class="btn" id="mOk">${esc(ok)}</button></div></form></div>`;
    const form = root.querySelector('form');
    const close = v => { root.innerHTML = ''; document.removeEventListener('keydown', onKey, true); resolve(v); };
    const onKey = e => { if (e.key === 'Escape') { e.stopPropagation(); close(null); } };
    document.addEventListener('keydown', onKey, true);
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (validate) { const err = validate(form); if (err) { toast(err); return; } }
      close(form);
    });
    const c = $('#mCancel'); if (c) c.onclick = () => close(null);
    root.querySelector('.scrim').addEventListener('mousedown', e => { if (e.target.classList.contains('scrim')) close(null); });
    if (onOpen) onOpen(form, close);
    const first = form.querySelector('input,select'); if (first) { first.focus(); if (first.select) first.select(); }
  });
}
// Because the form is removed on close we read values inside a wrapper instead:
async function ask(opts) {
  let values = null;
  const res = await modal({ ...opts, validate: f => { const e = opts.validate ? opts.validate(f) : null; if (!e) values = opts.collect(f); return e; } });
  return res ? values : null;
}

// ---------- data ----------
async function refresh() { lib = await bb.listLibrary(); render(); }

// ---------- shell rendering ----------
function renderChrome() {
  $('#menuBtn').innerHTML = icon('menu'); $('#addBtn').innerHTML = icon('add'); $('#topSettings').innerHTML = icon('settings');
  $('#searchIcon').innerHTML = icon('search'); $('#brandLogo').innerHTML = icon('book'); $('#splashLogo').innerHTML = icon('book');
  $('#rBack').innerHTML = icon('back'); $('#rPrev').innerHTML = icon('left'); $('#rNext').innerHTML = icon('right');
}
function brand() {
  $('#brandName').textContent = displayTitle();
  document.title = displayTitle();
  const st = $('#splashTitle'); if (st) st.textContent = displayTitle();
}

function renderSidebar() {
  const lc = s => (lib.links || []).filter(l => l.subject === s).length;
  const total = lib.subjects.reduce((n, s) => n + s.books.length + lc(s.name), 0);
  const sb = $('#sidebar');
  sb.classList.toggle('closed', !sideOpen);
  sb.innerHTML = `
    <button class="nav-item ${view.type === 'home' ? 'active' : ''}" data-nav="home">${icon('home')}<span class="nm">Library</span><span class="count">${total}</span></button>
    <div class="nav-sep"></div>
    <div class="nav-head">${icon('expand')}<span>Subjects</span></div>
    ${lib.subjects.map(s => `<button class="nav-item ${view.type === 'subject' && view.subject === s.name ? 'active' : ''}" data-subject="${esc(s.name)}">
      <span class="dot" style="${view.type === 'subject' && view.subject === s.name ? '' : ''}color:${colorOf(s.name)}">${esc(s.name[0].toUpperCase())}</span><span class="nm">${esc(s.name)}</span><span class="count">${s.books.length + lc(s.name) || ''}</span></button>`).join('')}
    <div class="nav-sep"></div>
    <button class="nav-item ${view.type === 'settings' ? 'active' : ''}" data-nav="settings">${icon('settings')}<span class="nm">Settings</span></button>`;
  sb.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.nav === 'home') go({ type: 'home' });
    else if (b.dataset.nav === 'settings') go({ type: 'settings' });
    else if (b.dataset.subject) go({ type: 'subject', subject: b.dataset.subject });
  };
}
function go(v) { view = v; $('#main').scrollTop = 0; render(); }

function matches(b) { return !query || (b.title + ' ' + b.subject).toLowerCase().includes(query.toLowerCase()); }

function cardHTML(b) {
  const last = settings.progress && settings.progress[b.id];
  return `<div class="card" data-id="${esc(b.id)}">
    <div class="card-head" style="background:${colorOf(b.subject)}">
      <div class="card-title" title="${esc(b.title)}">${esc(b.title)}</div><div class="card-sub">${esc(b.subject)}</div>
      <div class="cover" data-cover="${esc(b.id)}">${icon('book')}</div>
    </div>
    <div class="card-body">${last ? `<span>Last read: <b>page ${last}</b></span>` : '<span>Not opened yet</span>'}<span>PDF &middot; ${fmtSize(b.size)}</span></div>
    <div class="card-foot"><button class="icon-btn" data-act="open" title="Open">${icon('book')}</button><button class="icon-btn" data-act="more" title="More">${icon('more')}</button></div>
  </div>`;
}

function linkCardHTML(l) {
  let host = ''; try { host = new URL(l.url).hostname; } catch {}
  return `<div class="card" data-link="${esc(l.id)}">
    <div class="card-head" style="background:${colorOf(l.subject)}">
      <div class="card-title" title="${esc(l.title)}">${esc(l.title)}</div><div class="card-sub">${esc(l.subject)}</div>
      <div class="cover" data-linkcover="${esc(l.id)}">${icon('link')}</div>
    </div>
    <div class="card-body"><span><b>Online flipbook</b></span><span>${esc(host)}</span></div>
    <div class="card-foot"><button class="icon-btn" data-act="open" title="Open flipbook">${icon('link')}</button><button class="icon-btn" data-act="more" title="More">${icon('more')}</button></div>
  </div>`;
}

function render() {
  brand(); renderSidebar();
  const main = $('#main');
  if (view.type === 'settings') return renderSettings(main);
  let subjects = view.type === 'subject' ? lib.subjects.filter(s => s.name === view.subject) : lib.subjects;
  if (view.type === 'subject' && !subjects.length) { view = { type: 'home' }; return render(); }
  subjects = subjects.map(s => ({ ...s, books: s.books.filter(matches), links: (lib.links || []).filter(l => l.subject === s.name && matches({ title: l.title, subject: l.subject })) }));
  const showEmptySubject = view.type === 'subject' && !query;
  subjects = subjects.filter(s => s.books.length || s.links.length || showEmptySubject);
  if (!subjects.length) {
    main.innerHTML = `<div class="panel"><div class="empty"><div class="big">${icon('book')}</div>
      <h3>${query ? 'No books match your search' : 'Your Book Bag is empty'}</h3>
      <p>${query ? 'Try a different word.' : 'Add the PDF copies of your school books, or a link to an online flipbook, to get started.'}</p>
      ${query ? '' : '<button class="btn" id="emptyAdd">Add books</button>'}</div></div>`;
    const a = $('#emptyAdd'); if (a) a.onclick = () => addBooksFlow();
    return;
  }
  const first = (settings.userName || '').trim();
  const bannerHTML = view.type === 'subject' ? Art.banner(view.subject, esc(view.subject), `${(subjects[0].books.length + subjects[0].links.length)} book${subjects[0].books.length + subjects[0].links.length === 1 ? '' : 's'} in your Book Bag`, (settings.banners || {})[view.subject])
    : (query ? '' : Art.banner('', first ? `Welcome back, ${esc(first)}!` : 'Your Library', 'Pick a book and start reading'));
  main.innerHTML = bannerHTML + subjects.map(s => `<section class="panel">
    <div class="panel-head"><h2 class="${view.type === 'home' ? 'sub-link' : ''}" data-goto="${esc(s.name)}">${view.type === 'subject' ? 'Books &amp; flipbooks' : esc(s.name)}</h2>
      <button class="link-btn" data-addlink="${esc(s.name)}">+ Add flipbook link</button><button class="link-btn" data-addto="${esc(s.name)}">+ Add book</button></div>
    ${s.books.length || s.links.length ? `<div class="grid">${s.books.map(cardHTML).join('')}${s.links.map(linkCardHTML).join('')}</div>` :
      `<div class="empty" style="padding:28px"><p style="margin:0">No books in ${esc(s.name)} yet.</p></div>`}</section>`).join('');
  main.onclick = e => {
    const g = e.target.closest('[data-goto]'); if (g && view.type === 'home') return go({ type: 'subject', subject: g.dataset.goto });
    const a = e.target.closest('[data-addto]'); if (a) return addBooksFlow(a.dataset.addto);
    const al = e.target.closest('[data-addlink]'); if (al) return addLinkFlow(al.dataset.addlink);
    const card = e.target.closest('.card'); if (!card) return;
    if (card.dataset.link) {
      const l = lib.links.find(x => x.id === card.dataset.link), act = e.target.closest('[data-act]');
      return act && act.dataset.act === 'more' ? linkMenu(act, l) : bb.openLink(l.url);
    }
    const book = findBook(card.dataset.id);
    const act = e.target.closest('[data-act]');
    if (act && act.dataset.act === 'more') return bookMenu(act, book);
    openBook(book);
  };
  loadCovers(); loadLinkCovers();
}
const findBook = id => lib.subjects.flatMap(s => s.books).find(b => b.id === id);

// ---------- covers (page 1 thumbnails, cached on disk) ----------
let coverQueue = Promise.resolve();
function loadCovers() {
  document.querySelectorAll('[data-cover]').forEach(el => {
    const id = el.dataset.cover;
    coverQueue = coverQueue.then(async () => {
      if (!document.body.contains(el)) return;
      try {
        let url = await bb.getThumb(id);
        if (!url) {
          const pdf = await pdfjsLib.getDocument({ data: await bb.readBook(id) }).promise;
          const page = await pdf.getPage(1);
          const vp0 = page.getViewport({ scale: 1 });
          const vp = page.getViewport({ scale: 260 / vp0.width });
          const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
          const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
          await page.render({ canvasContext: ctx, viewport: vp }).promise;
          url = c.toDataURL('image/jpeg', 0.8);
          await bb.setThumb(id, url); pdf.destroy();
        }
        if (document.body.contains(el)) el.innerHTML = `<img alt="" src="${url}">`;
      } catch (err) { /* keep placeholder icon */ }
    });
  });
}

function loadLinkCovers() {
  document.querySelectorAll('[data-linkcover]').forEach(el => {
    const id = el.dataset.linkcover, l = lib.links.find(x => x.id === id);
    coverQueue = coverQueue.then(async () => {
      if (!l || !document.body.contains(el)) return;
      let url = await bb.getLinkThumb(id);
      if (!url && !linkTried.has(id)) { linkTried.add(id); url = await bb.captureLink(id, l.url); }
      if (url && document.body.contains(el)) el.innerHTML = `<img alt="" src="${url}">`;
    });
  });
}
const linkTried = new Set();
function linkMenu(anchor, l) {
  closeMenu();
  const r = anchor.getBoundingClientRect(), m = document.createElement('div'); m.className = 'menu';
  m.innerHTML = '<button data-m="open">Open flipbook</button><button data-m="img">Choose cover image&hellip;</button><button data-m="cap">Refresh cover from website</button><button data-m="move">Move to subject&hellip;</button><button data-m="remove">Remove link</button>';
  m.style.left = Math.min(r.left, innerWidth - 220) + 'px'; m.style.top = Math.max(8, r.top - 190) + 'px';
  document.body.appendChild(m);
  m.onclick = async e => {
    const k = e.target.dataset.m; closeMenu();
    if (k === 'open') bb.openLink(l.url);
    if (k === 'img') { if (await bb.pickLinkImage(l.id)) render(); }
    if (k === 'cap') { toast('Capturing cover… this takes a few seconds'); linkTried.add(l.id); const u = await bb.captureLink(l.id, l.url); toast(u ? 'Cover updated' : 'Could not capture the page (are you online?)'); render(); }
    if (k === 'move') { const s = await chooseSubject('Move link', `Move "${esc(l.title)}" to which subject?`, l.subject); if (s && s !== l.subject) { await bb.createSubject(s); await bb.moveLink(l.id, s); await load(); } }
    if (k === 'remove') { if (await modal({ title: 'Remove this link?', text: `"${esc(l.title)}" will be removed from your Book Bag.`, ok: 'Remove' })) { await bb.removeLink(l.id); await load(); } }
  };
  setTimeout(() => document.addEventListener('click', closeMenu, { once: true }), 0);
}
async function addLinkFlow(preselect) {
  const v = await ask({
    title: 'Add flipbook link', text: 'Paste the web address of an online book, e.g. a Folens digital flipbook.', ok: 'Add',
    body: `<div class="field"><label>Title</label><input class="input" name="t" maxlength="80" placeholder="e.g. SMART Business 2nd Ed."></div>
           <div class="field"><label>Web address</label><input class="input" name="u" placeholder="https://…"></div>` + subjectPicker(preselect || (view.type === 'subject' ? view.subject : 'Business Studies')),
    onOpen: wirePicker,
    validate: f => !f.u.value.trim() ? 'Please paste a web address' : !readPicker(f) ? 'Please enter a subject name' : null,
    collect: f => ({ title: f.t.value, url: f.u.value, subject: readPicker(f) })
  });
  if (!v) return;
  try { await bb.createSubject(v.subject); await bb.addLink(v); toast('Flipbook link added'); await load(); go({ type: 'subject', subject: v.subject }); }
  catch (e) { toast(errText(e)); }
}

// ---------- menus ----------
function bookMenu(anchor, book) {
  closeMenu();
  const r = anchor.getBoundingClientRect();
  const m = document.createElement('div'); m.className = 'menu';
  m.innerHTML = `<button data-m="open">Open</button><button data-m="move">Move to subject&hellip;</button><button data-m="remove">Remove from Book Bag</button>`;
  m.style.left = Math.min(r.left, innerWidth - 220) + 'px'; m.style.top = Math.max(8, r.top - 120) + 'px';
  document.body.appendChild(m);
  m.onclick = async e => {
    const k = e.target.dataset.m; closeMenu();
    if (k === 'open') openBook(book);
    if (k === 'move') moveFlow(book);
    if (k === 'remove') {
      const ok = await modal({ title: 'Remove this book?', text: `"${esc(book.title)}" will be deleted from your Book Bag folder.`, ok: 'Remove' });
      if (ok) { await bb.removeBook(book.id); toast('Book removed'); await load(); }
    }
  };
  setTimeout(() => document.addEventListener('click', closeMenu, { once: true }), 0);
}
function closeMenu() { document.querySelectorAll('.menu').forEach(m => m.remove()); }

// ---------- adding books / subjects ----------
function subjectPicker(preselect) {
  const opts = lib.subjects.map(s => `<option value="${esc(s.name)}" ${s.name === preselect ? 'selected' : ''}>${esc(s.name)}</option>`).join('');
  return `<div class="field"><label>Subject area</label><select class="input" name="subject">${opts}<option value="__new__">+ New subject&hellip;</option></select></div>
          <div class="field" id="newWrap" hidden><label>New subject name</label><input class="input" name="newname" maxlength="40" placeholder="e.g. Digital Media"></div>`;
}
function wirePicker(form) {
  const sel = form.querySelector('[name=subject]'), wrap = form.querySelector('#newWrap');
  const upd = () => { wrap.hidden = sel.value !== '__new__'; if (!wrap.hidden) form.querySelector('[name=newname]').focus(); };
  sel.onchange = upd; upd();
}
const readPicker = f => f.subject.value === '__new__' ? f.newname.value.trim() : f.subject.value;

async function chooseSubject(title, text, preselect) {
  return ask({
    title, text, ok: 'Continue', body: subjectPicker(preselect), onOpen: wirePicker,
    validate: f => readPicker(f) ? null : 'Please enter a subject name', collect: readPicker
  });
}
async function addBooksFlow(preselect) {
  const subject = await chooseSubject('Add books', 'Choose the subject area these books belong to, then pick the PDF files.',
    preselect || (view.type === 'subject' ? view.subject : lib.subjects[0] && lib.subjects[0].name));
  if (!subject) return;
  const files = await bb.pickFiles(); if (!files.length) return;
  await finishAdd(subject, files);
}
async function finishAdd(subject, files) {
  try { await bb.createSubject(subject); const n = await bb.addFiles(subject, files); toast(`${n} book${n === 1 ? '' : 's'} added to ${subject}`); await load(); go({ type: 'subject', subject }); }
  catch (e) { toast(e.message.replace(/^Error invoking remote method '[^']+': Error: /, '')); }
}
async function moveFlow(book) {
  const s = await chooseSubject('Move book', `Move "${esc(book.title)}" to which subject?`, book.subject);
  if (!s || s === book.subject) return;
  await bb.createSubject(s); await bb.moveBook(book.id, s); toast('Book moved'); await load();
}
const errText = e => String(e.message || e).replace(/^Error invoking remote method '[^']+': Error: /, '');

// ---------- settings page ----------
function renderSettings(main) {
  const draft = { userName: settings.userName || '', appName: settings.appName || 'Book Bag' };
  main.innerHTML = `<section class="panel"><div class="panel-head"><h2>Settings</h2></div><div class="form">
    <div class="preview"><span class="brand-logo">${icon('book')}</span><span id="pv"></span></div>
    <div class="field"><label>Your name</label><input class="input" id="sName" maxlength="30" placeholder="e.g. Aoife" value="${esc(draft.userName)}"></div>
    <div class="field"><label>App name (shown on the splash screen)</label><input class="input" id="sApp" maxlength="30" value="${esc(draft.appName)}"></div>
    <button class="btn" id="sSave">Save</button>
  </div></section>
  <section class="panel"><div class="panel-head"><h2>Subject areas</h2><button class="link-btn" id="newSubj">+ New subject</button></div>
    <p style="color:var(--muted);margin-top:0">Rename a subject, pick its colour, or remove it once it has no books. Renaming also renames its folder inside <b>Book Bag</b>.</p>
    <div id="subjList"></div></section>
  <section class="panel"><div class="panel-head"><h2>Library folder</h2></div>
    <p style="color:var(--muted);margin-top:0;word-break:break-all">${esc(lib.folder)}</p>
    <button class="btn outline" id="openFolder">Open Book Bag folder</button></section>`;
  const pv = () => { const t = { ...settings, userName: $('#sName').value, appName: $('#sApp').value || 'Book Bag' }; const sv = settings; settings = t; $('#pv').textContent = displayTitle(); settings = sv; };
  pv(); $('#sName').oninput = pv; $('#sApp').oninput = pv;
  $('#sSave').onclick = async () => { settings = await bb.saveSettings({ userName: $('#sName').value, appName: $('#sApp').value }); brand(); toast('Settings saved'); };
  $('#openFolder').onclick = () => bb.openFolder();
  $('#newSubj').onclick = async () => {
    const n = await ask({ title: 'New subject', body: '<div class="field"><label>Subject name</label><input class="input" name="n" maxlength="40"></div>', ok: 'Create',
      validate: f => f.n.value.trim() ? null : 'Please enter a name', collect: f => f.n.value.trim() });
    if (n) { try { await bb.createSubject(n); await load(); } catch (e) { toast(errText(e)); } }
  };
  const list = $('#subjList');
  list.innerHTML = lib.subjects.map(s => `<div class="subj-row" data-s="${esc(s.name)}">
    <span class="dot" style="color:${colorOf(s.name)}">${esc(s.name[0].toUpperCase())}</span>
    <input class="input" value="${esc(s.name)}" maxlength="40" data-rename>
    <div class="swatches">${PALETTE.map(c => `<button class="sw ${colorOf(s.name) === c ? 'on' : ''}" style="background:${c}" data-color="${c}" title="${c}"></button>`).join('')}</div>
    <button class="pill" data-banner title="Choose the graphic for this subject">Graphic</button>
    <span style="color:var(--muted);width:60px;font-size:12px">${s.books.length} book${s.books.length === 1 ? '' : 's'}</span>
    <button class="icon-btn" data-del title="Delete subject">${icon('trash')}</button></div>`).join('');
  list.onclick = async e => {
    const row = e.target.closest('.subj-row'); if (!row) return; const name = row.dataset.s;
    if (e.target.closest('[data-banner]')) return pickGraphic(name);
    const sw = e.target.closest('[data-color]');
    if (sw) { settings = await bb.saveSettings({ colors: { [name]: sw.dataset.color } }); render(); }
    if (e.target.closest('[data-del]')) {
      try { await bb.deleteSubject(name); toast('Subject deleted'); await load(); } catch (er) { toast(errText(er)); }
    }
  };
  list.onchange = async e => {
    if (!e.target.matches('[data-rename]')) return;
    const row = e.target.closest('.subj-row'), old = row.dataset.s;
    try { await bb.renameSubject(old, e.target.value); toast('Subject renamed'); } catch (er) { toast(errText(er)); }
    await load();
  };
}
function fileToDataURL(file, maxW = 1000) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => { const k = Math.min(1, maxW / img.width), c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k;
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.85)); };
    img.onerror = () => rej(new Error('That file is not a picture')); img.src = url;
  });
}
async function pickGraphic(name) {
  const cur = (settings.banners || {})[name] || {};
  const v = await ask({
    title: 'Subject graphic', text: `Choose the banner picture for <b>${esc(name)}</b>.`, ok: 'Save',
    body: `<div class="field"><label>Built-in illustration</label><select class="input" name="sc">
        ${cur.image ? '<option value="__keep__">Keep my own picture</option>' : ''}<option value="">Automatic (match the subject name)</option>
        ${Art.list().map(([k, l]) => `<option value="${k}" ${cur.scene === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></div>
      <div class="field"><label>Or upload your own picture (this wins over the list)</label><input class="input" type="file" name="img" accept="image/*" style="padding:10px;height:auto"></div>`,
    collect: f => ({ scene: f.sc.value, file: f.img.files[0] || null })
  });
  if (!v) return;
  try {
    let val;
    if (v.file) val = { image: await fileToDataURL(v.file) };
    else if (v.scene === '__keep__') return;
    else val = v.scene ? { scene: v.scene } : null;
    settings = await bb.saveSettings({ banners: { [name]: val } }); toast('Graphic saved'); render();
  } catch (e) { toast(errText(e)); }
}
async function load() { settings = await bb.getSettings(); lib = await bb.listLibrary(); render(); }

// ---------- reader ----------
const R = { pdf: null, book: null, page: 1, z: 1, mode: 'page', task: null };

async function openBook(book) {
  toast('Opening ' + book.title + '…');
  let pdf;
  try { pdf = await pdfjsLib.getDocument({ data: await bb.readBook(book.id) }).promise; }
  catch (e) { toast('Sorry, this PDF could not be opened.'); return; }
  const last = settings.progress && settings.progress[book.id];
  const n = pdf.numPages;
  const answer = await ask({
    title: 'Go to page',
    text: `<b>${esc(book.title)}</b><br>This book has ${n} pages.`,
    ok: 'Enter', cancel: 'Cancel',
    body: `<input class="input" name="p" type="text" inputmode="numeric" value="1" autocomplete="off" aria-label="Page number">
           ${last && last > 1 ? `<div class="hint">You were last on page ${last}. <a id="resume">Go there</a></div>` : ''}`,
    onOpen: f => { const r = f.querySelector('#resume'); if (r) r.onclick = () => { f.p.value = last; f.p.focus(); f.p.select(); }; },
    validate: f => /^\s*\d+\s*$/.test(f.p.value) ? null : 'Please type a page number',
    collect: f => Math.min(n, Math.max(1, parseInt(f.p.value, 10)))
  });
  if (!answer) { pdf.destroy(); return; }   // cancel -> back to library
  R.pdf = pdf; R.book = book; R.page = answer; R.z = 1; R.mode = 'page';
  $('#rTitle').textContent = book.title; $('#rOf').textContent = `/ ${n}`;
  $('#reader').hidden = false; document.body.dataset.reading = '1';
  await draw();
}
async function draw() {
  const n = R.pdf.numPages; R.page = Math.min(n, Math.max(1, R.page));
  $('#rPage').value = R.page; $('#rPrev').disabled = R.page <= 1; $('#rNext').disabled = R.page >= n;
  $('#rFit').textContent = R.mode === 'page' ? 'Fit width' : 'Fit page';
  $('#rZoomLabel').textContent = Math.round(R.z * 100) + '%';
  const stage = $('#rStage');
  const page = await R.pdf.getPage(R.page);
  const vp1 = page.getViewport({ scale: 1 });
  const fitW = (stage.clientWidth - 36) / vp1.width, fitP = Math.min(fitW, (stage.clientHeight - 36) / vp1.height);
  const scale = (R.mode === 'page' ? fitP : fitW) * R.z, dpr = window.devicePixelRatio || 1;
  const vp = page.getViewport({ scale: scale * dpr });
  const c = $('#rCanvas');
  if (R.task) { try { R.task.cancel(); } catch {} }
  const off = document.createElement('canvas'); off.width = vp.width; off.height = vp.height;
  R.task = page.render({ canvasContext: off.getContext('2d'), viewport: vp });
  try { await R.task.promise; } catch { return; }
  c.width = vp.width; c.height = vp.height; c.style.width = vp.width / dpr + 'px'; c.style.height = vp.height / dpr + 'px';
  c.getContext('2d').drawImage(off, 0, 0);
  stage.scrollTop = 0;
  bb.setProgress(R.book.id, R.page); settings.progress[R.book.id] = R.page;
}
function closeReader() {
  if (R.task) { try { R.task.cancel(); } catch {} }
  if (R.pdf) R.pdf.destroy(); R.pdf = null;
  $('#reader').hidden = true; delete document.body.dataset.reading; render();
}
const turn = d => { if (R.pdf) { R.page += d; draw(); } };
function wireReader() {
  $('#rBack').onclick = closeReader;
  $('#rPrev').onclick = () => turn(-1); $('#rNext').onclick = () => turn(1);
  $('#rZoomIn').onclick = () => { R.z = Math.min(4, +(R.z + 0.25).toFixed(2)); draw(); };
  $('#rZoomOut').onclick = () => { R.z = Math.max(0.25, +(R.z - 0.25).toFixed(2)); draw(); };
  $('#rFit').onclick = () => { R.mode = R.mode === 'page' ? 'width' : 'page'; R.z = 1; draw(); };
  const jump = () => { const v = parseInt($('#rPage').value, 10); R.page = isNaN(v) ? R.page : v; draw(); };
  $('#rPage').addEventListener('keydown', e => { if (e.key === 'Enter') { jump(); e.target.blur(); } e.stopPropagation(); if (e.key === 'Escape') { e.target.value = R.page; e.target.blur(); } });
  $('#rPage').addEventListener('focus', e => e.target.select());
  document.addEventListener('keydown', e => {
    if ($('#reader').hidden || $('#modalRoot').firstChild) return;
    if (['ArrowRight', 'PageDown'].includes(e.key)) { turn(1); e.preventDefault(); }
    else if (['ArrowLeft', 'PageUp'].includes(e.key)) { turn(-1); e.preventDefault(); }
    else if (e.key === 'Home') { R.page = 1; draw(); } else if (e.key === 'End') { R.page = R.pdf.numPages; draw(); }
    else if (e.key === 'Escape') closeReader();
  });
  let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (R.pdf) draw(); }, 150); });
}

// ---------- boot ----------
async function boot() {
  renderChrome(); wireReader();
  $('#splashArt').innerHTML = Art.splash();
  const msgs = ['Packing your bag\u2026', 'Sharpening pencils\u2026', 'Finding your books\u2026', 'Ready to read!'];
  msgs.forEach((m, i) => setTimeout(() => { const e = $('#splashMsg'); if (e) e.textContent = m; }, i * 800));
  $('#menuBtn').onclick = () => { sideOpen = !sideOpen; renderSidebar(); };
  $('#addBtn').onclick = e => {
    e.stopPropagation(); closeMenu(); const r = e.currentTarget.getBoundingClientRect(), m = document.createElement('div'); m.className = 'menu';
    m.innerHTML = '<button data-m="b">Add PDF books&hellip;</button><button data-m="l">Add online flipbook link&hellip;</button>';
    m.style.left = (r.right - 220) + 'px'; m.style.top = r.bottom + 6 + 'px'; document.body.appendChild(m);
    m.onclick = ev => { const k = ev.target.dataset.m; closeMenu(); if (k === 'b') addBooksFlow(); if (k === 'l') addLinkFlow(); };
    setTimeout(() => document.addEventListener('click', closeMenu, { once: true }), 0);
  };
  $('#topSettings').onclick = () => go({ type: 'settings' });
  $('#search').oninput = e => { query = e.target.value.trim(); if (view.type === 'settings') view = { type: 'home' }; render(); };
  $('#brandName').parentElement.onclick = () => go({ type: 'home' });

  // drag & drop PDFs onto the window
  let depth = 0; const hint = $('#dropHint');
  addEventListener('dragenter', e => { e.preventDefault(); depth++; hint.classList.add('on'); });
  addEventListener('dragleave', () => { if (--depth <= 0) { depth = 0; hint.classList.remove('on'); } });
  addEventListener('dragover', e => e.preventDefault());
  addEventListener('drop', async e => {
    e.preventDefault(); depth = 0; hint.classList.remove('on');
    const files = [...e.dataTransfer.files].map(f => bb.pathForFile(f)).filter(p => /\.pdf$/i.test(p));
    if (!files.length) return toast('Only PDF books can be added');
    const s = await chooseSubject('Add dropped books', `${files.length} PDF${files.length === 1 ? '' : 's'} ready. Which subject?`, view.type === 'subject' ? view.subject : undefined);
    if (s) finishAdd(s, files);
  });

  await load();
  const sp = $('#splash');
  setTimeout(() => { sp.classList.add('out'); setTimeout(() => sp.remove(), 600); }, 3300);
}
boot();
