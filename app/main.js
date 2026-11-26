// Book Bag - Electron main process
const { app, BrowserWindow, ipcMain, dialog, shell, Menu } = require('electron');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

// Everything (Book Bag folder, settings, thumbnails) lives next to the app.
const isDev = path.basename(process.execPath).toLowerCase().startsWith('electron');
const BASE = isDev ? __dirname : path.dirname(process.execPath);
const BOOKBAG = path.join(BASE, 'Book Bag');
const SETTINGS_FILE = path.join(BASE, 'settings.json');
const THUMBS = path.join(BASE, '.thumbs');

const DEFAULT_SUBJECTS = ['English', 'Irish', 'Maths', 'Science', 'History', 'Geography',
  'Business Studies', 'CSPE', 'French', 'Religion', 'Home Economics'];
const DEFAULT_LINKS = [{ id: 'smart-business-2nd-ed', title: 'SMART Business 2nd Ed. - Textbook (Flipbook)', subject: 'Business Studies',
  url: 'https://digital.folens.ie/sites/default/files/bulk_upload/SMARTBusiness2ndEd/SB2_TB_FLIPBOOK/index.html' }];
const DEFAULTS = { userName: '', appName: 'Book Bag', colors: {}, banners: {}, progress: {}, links: [], seededLinks: false };

fs.mkdirSync(BOOKBAG, { recursive: true });
fs.mkdirSync(THUMBS, { recursive: true });
if (!fs.existsSync(SETTINGS_FILE)) {
  DEFAULT_SUBJECTS.forEach(s => fs.mkdirSync(path.join(BOOKBAG, s), { recursive: true }));
}

function readSettings() {
  let s;
  try { s = { ...DEFAULTS, ...JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8')) }; } catch { s = { ...DEFAULTS }; }
  if (!s.seededLinks) { s.links = [...(s.links || []), ...DEFAULT_LINKS.filter(d => !(s.links || []).some(l => l.id === d.id))]; s.seededLinks = true; try { writeSettings(s); } catch {} }
  return s;
}
function writeSettings(s) { fs.writeFileSync(SETTINGS_FILE, JSON.stringify(s, null, 2)); return s; }
if (!fs.existsSync(SETTINGS_FILE)) writeSettings(DEFAULTS);

const cleanName = n => String(n || '').replace(/[\\/:*?"<>|]/g, '').replace(/^\.+/, '').trim().slice(0, 40);
const inside = p => { const r = path.resolve(p); return r === BOOKBAG || r.startsWith(BOOKBAG + path.sep); };
const abs = rel => { const p = path.resolve(BOOKBAG, rel); if (!inside(p)) throw new Error('Bad path'); return p; };
const isPdf = f => f.toLowerCase().endsWith('.pdf');
const titleOf = f => f.replace(/\.pdf$/i, '').replace(/[_]+/g, ' ').trim();

function uniqueDest(dir, file) {
  let dest = path.join(dir, file), i = 1;
  const { name, ext } = path.parse(file);
  while (fs.existsSync(dest)) dest = path.join(dir, `${name} (${i++})${ext}`);
  return dest;
}

function listLibrary() {
  // Loose PDFs dropped into the root of "Book Bag" are tidied into "Unsorted".
  for (const e of fs.readdirSync(BOOKBAG, { withFileTypes: true })) {
    if (e.isFile() && isPdf(e.name)) {
      const dir = path.join(BOOKBAG, 'Unsorted'); fs.mkdirSync(dir, { recursive: true });
      fs.renameSync(path.join(BOOKBAG, e.name), uniqueDest(dir, e.name));
    }
  }
  const subjects = fs.readdirSync(BOOKBAG, { withFileTypes: true })
    .filter(e => e.isDirectory() && !e.name.startsWith('.'))
    .map(e => {
      const books = fs.readdirSync(path.join(BOOKBAG, e.name), { withFileTypes: true })
        .filter(f => f.isFile() && isPdf(f.name))
        .map(f => {
          const st = fs.statSync(path.join(BOOKBAG, e.name, f.name));
          return { id: `${e.name}/${f.name}`, title: titleOf(f.name), subject: e.name, size: st.size, mtime: st.mtimeMs };
        })
        .sort((a, b) => a.title.localeCompare(b.title, undefined, { numeric: true }));
      return { name: e.name, books };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
  const links = readSettings().links || [];
  for (const l of links) { // make sure a subject exists for every link
    if (!subjects.some(s => s.name === l.subject)) subjects.push({ name: l.subject, books: [] });
    fs.mkdirSync(path.join(BOOKBAG, l.subject), { recursive: true });
  }
  subjects.sort((a, b) => a.name.localeCompare(b.name));
  return { subjects, links, folder: BOOKBAG };
}

const thumbPath = rel => {
  const st = fs.statSync(abs(rel));
  return path.join(THUMBS, crypto.createHash('sha1').update(rel + st.size + st.mtimeMs).digest('hex') + '.jpg');
};

let win;
function createWindow() {
  Menu.setApplicationMenu(null);
  win = new BrowserWindow({
    width: 1280, height: 820, minWidth: 820, minHeight: 560, title: 'Book Bag',
    backgroundColor: '#ffffff', show: false,
    icon: path.join(__dirname, 'renderer', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true }
  });
  win.once('ready-to-show', () => win.show());
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', e => e.preventDefault());
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
}

ipcMain.handle('settings:get', () => readSettings());
ipcMain.handle('settings:save', (_e, patch) => {
  const s = readSettings();
  for (const k of ['userName', 'appName']) if (typeof patch[k] === 'string') s[k] = patch[k].trim().slice(0, 40);
  if (!s.appName) s.appName = 'Book Bag';
  if (patch.colors && typeof patch.colors === 'object') s.colors = { ...s.colors, ...patch.colors };
  if (patch.banners && typeof patch.banners === 'object') { s.banners = s.banners || {}; for (const [k, v] of Object.entries(patch.banners)) { if (v === null) delete s.banners[k]; else s.banners[k] = v; } }
  return writeSettings(s);
});
ipcMain.handle('progress:set', (_e, rel, page) => { const s = readSettings(); s.progress[rel] = page; writeSettings(s); });

ipcMain.handle('library:list', () => listLibrary());
ipcMain.handle('library:openFolder', () => shell.openPath(BOOKBAG));
ipcMain.handle('library:pickFiles', async () => {
  const r = await dialog.showOpenDialog(win, {
    title: 'Add books to Book Bag', properties: ['openFile', 'multiSelections'],
    filters: [{ name: 'PDF books', extensions: ['pdf'] }]
  });
  return r.canceled ? [] : r.filePaths;
});
ipcMain.handle('library:addFiles', (_e, subject, files) => {
  const name = cleanName(subject); if (!name) throw new Error('Please choose a subject');
  const dir = path.join(BOOKBAG, name); fs.mkdirSync(dir, { recursive: true });
  let added = 0;
  for (const f of files) if (isPdf(f) && fs.existsSync(f)) { fs.copyFileSync(f, uniqueDest(dir, path.basename(f))); added++; }
  return added;
});
ipcMain.handle('library:createSubject', (_e, name) => {
  name = cleanName(name); if (!name) throw new Error('Please enter a subject name');
  fs.mkdirSync(path.join(BOOKBAG, name), { recursive: true }); return name;
});
ipcMain.handle('library:renameSubject', (_e, oldName, newName) => {
  newName = cleanName(newName); if (!newName) throw new Error('Please enter a name');
  if (newName === oldName) return newName;
  const to = path.join(BOOKBAG, newName);
  if (fs.existsSync(to)) throw new Error(`"${newName}" already exists`);
  fs.renameSync(abs(oldName), to);
  const s = readSettings();
  if (s.banners && s.banners[oldName]) { s.banners[newName] = s.banners[oldName]; delete s.banners[oldName]; }
  if (s.colors[oldName]) { s.colors[newName] = s.colors[oldName]; delete s.colors[oldName]; }
  for (const k of Object.keys(s.progress)) if (k.startsWith(oldName + '/')) { s.progress[newName + k.slice(oldName.length)] = s.progress[k]; delete s.progress[k]; }
  writeSettings(s); return newName;
});
ipcMain.handle('library:deleteSubject', (_e, name) => {
  const dir = abs(name);
  if (fs.readdirSync(dir).some(f => !f.startsWith('.'))) throw new Error('Only empty subjects can be deleted. Remove its books first.');
  fs.rmSync(dir, { recursive: true, force: true });
});
ipcMain.handle('library:removeBook', (_e, rel) => {
  try { fs.unlinkSync(thumbPath(rel)); } catch {}
  fs.unlinkSync(abs(rel));
  const s = readSettings(); delete s.progress[rel]; writeSettings(s);
});
ipcMain.handle('library:moveBook', (_e, rel, subject) => {
  subject = cleanName(subject); const dir = path.join(BOOKBAG, subject); fs.mkdirSync(dir, { recursive: true });
  const dest = uniqueDest(dir, path.basename(rel)); fs.renameSync(abs(rel), dest);
  const s = readSettings(); const nid = `${subject}/${path.basename(dest)}`;
  if (s.progress[rel]) { s.progress[nid] = s.progress[rel]; delete s.progress[rel]; writeSettings(s); }
});
// ---- web links (online flipbooks) ----
const okUrl = u => { try { return ['http:', 'https:'].includes(new URL(u).protocol); } catch { return false; } };
const linkThumb = id => path.join(THUMBS, 'link-' + String(id).replace(/[^\w-]/g, '') + '.txt');
ipcMain.handle('links:add', (_e, { title, url, subject }) => {
  url = String(url || '').trim(); if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
  if (!okUrl(url)) throw new Error('That does not look like a web address');
  subject = cleanName(subject); if (!subject) throw new Error('Please choose a subject');
  const s = readSettings(); const id = 'l' + Date.now().toString(36);
  s.links.push({ id, title: String(title || '').trim().slice(0, 80) || new URL(url).hostname, url, subject }); writeSettings(s); return id;
});
ipcMain.handle('links:remove', (_e, id) => {
  const s = readSettings(); s.links = s.links.filter(l => l.id !== id); writeSettings(s); try { fs.unlinkSync(linkThumb(id)); } catch {}
});
ipcMain.handle('links:move', (_e, id, subject) => {
  const s = readSettings(); const l = s.links.find(x => x.id === id); if (l) { l.subject = cleanName(subject) || l.subject; writeSettings(s); }
});
ipcMain.handle('links:open', (_e, url) => {
  if (!okUrl(url)) return;
  const w = new BrowserWindow({ width: 1280, height: 860, title: 'Book Bag', autoHideMenuBar: true,
    icon: path.join(__dirname, 'renderer', 'icon.png'), webPreferences: { sandbox: true, contextIsolation: true } });
  w.setMenuBarVisibility(false);
  w.webContents.setWindowOpenHandler(({ url: u }) => { if (okUrl(u)) w.loadURL(u); return { action: 'deny' }; });
  w.loadURL(url);
});
ipcMain.handle('links:getThumb', (_e, id) => { try { return fs.readFileSync(linkThumb(id), 'utf8'); } catch { return null; } });
ipcMain.handle('links:capture', async (_e, id, url) => {   // screenshot the live page as a cover
  if (!okUrl(url)) return null;
  const w = new BrowserWindow({ show: false, width: 1100, height: 1500, webPreferences: { sandbox: true, offscreen: false } });
  try {
    await Promise.race([w.loadURL(url), new Promise((_r, rej) => setTimeout(() => rej(new Error('timeout')), 20000))]);
    await new Promise(r => setTimeout(r, 4500));
    const img = await w.webContents.capturePage();
    const jpg = img.resize({ width: 300 }).toJPEG(80);
    const data = 'data:image/jpeg;base64,' + jpg.toString('base64');
    fs.writeFileSync(linkThumb(id), data); return data;
  } catch { return null; } finally { if (!w.isDestroyed()) w.destroy(); }
});
ipcMain.handle('links:pickImage', async (_e, id) => {
  const r = await dialog.showOpenDialog(win, { title: 'Choose a cover image', properties: ['openFile'], filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp'] }] });
  if (r.canceled) return null;
  const f = r.filePaths[0], ext = path.extname(f).slice(1).toLowerCase().replace('jpg', 'jpeg');
  const data = `data:image/${ext};base64,` + fs.readFileSync(f).toString('base64');
  fs.writeFileSync(linkThumb(id), data); return data;
});
ipcMain.handle('book:read', (_e, rel) => fs.readFileSync(abs(rel)));
ipcMain.handle('thumb:get', (_e, rel) => {
  try { return 'data:image/jpeg;base64,' + fs.readFileSync(thumbPath(rel)).toString('base64'); } catch { return null; }
});
ipcMain.handle('thumb:set', (_e, rel, dataUrl) => {
  try { fs.writeFileSync(thumbPath(rel), Buffer.from(String(dataUrl).split(',')[1], 'base64')); } catch {}
});

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
