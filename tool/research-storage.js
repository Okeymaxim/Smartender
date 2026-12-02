'use strict';

// The file preview can keep full-size images without using the localStorage string quota.
let localResearchDatabase;

function openResearchDatabase() {
  localResearchDatabase ??= new Promise((resolve, reject) => {
    const request = indexedDB.open('smartender-research', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('snapshots');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('Хранилище занято другой вкладкой.'));
  }).catch(error => {
    localResearchDatabase = undefined;
    throw error;
  });
  return localResearchDatabase;
}

async function accessResearchSnapshot(mode, action) {
  const database = await openResearchDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction('snapshots', mode);
    const request = action(transaction.objectStore('snapshots'));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onabort = () => reject(transaction.error ?? request.error);
  });
}
