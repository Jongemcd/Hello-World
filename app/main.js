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
const DEFAULTS = { userName: '', appName: 'Book Bag', colors: {}, progress: {} };

fs.mkdirSync(BOOKBAG, { recursive: true });
fs.mkdirSync(THUMBS, { recursive: true });
if (!fs.existsSync(SETTINGS_FILE)) {
  DEFAULT_SUBJECTS.forEach(s => fs.mkdirSync(path.join(BOOKBAG, s), { recursive: true }));
}

function readSettings() {
  try { return { ...DEFAULTS, ...JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8')) }; }
  catch { return { ...DEFAULTS }; }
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
  return { subjects, folder: BOOKBAG };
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
ipcMain.handle('book:read', (_e, rel) => fs.readFileSync(abs(rel)));
ipcMain.handle('thumb:get', (_e, rel) => {
  try { return 'data:image/jpeg;base64,' + fs.readFileSync(thumbPath(rel)).toString('base64'); } catch { return null; }
});
ipcMain.handle('thumb:set', (_e, rel, dataUrl) => {
  try { fs.writeFileSync(thumbPath(rel), Buffer.from(String(dataUrl).split(',')[1], 'base64')); } catch {}
});

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
