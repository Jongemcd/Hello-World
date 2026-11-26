const { contextBridge, ipcRenderer, webUtils } = require('electron');
const inv = (c, ...a) => ipcRenderer.invoke(c, ...a);
contextBridge.exposeInMainWorld('bb', {
  getSettings: () => inv('settings:get'),
  saveSettings: s => inv('settings:save', s),
  setProgress: (rel, page) => inv('progress:set', rel, page),
  listLibrary: () => inv('library:list'),
  openFolder: () => inv('library:openFolder'),
  pickFiles: () => inv('library:pickFiles'),
  addFiles: (subject, files) => inv('library:addFiles', subject, files),
  createSubject: n => inv('library:createSubject', n),
  renameSubject: (a, b) => inv('library:renameSubject', a, b),
  deleteSubject: n => inv('library:deleteSubject', n),
  removeBook: id => inv('library:removeBook', id),
  moveBook: (id, subject) => inv('library:moveBook', id, subject),
  readBook: id => inv('book:read', id),
  getThumb: id => inv('thumb:get', id),
  setThumb: (id, url) => inv('thumb:set', id, url),
  pathForFile: f => webUtils.getPathForFile(f)
});
