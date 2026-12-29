const MAX_AGE = 60 * 60 * 1000; // 1 hour

function run(mode, action) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open("codecity", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("repos");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction("repos", mode);
      const request = action(tx.objectStore("repos"));
      tx.oncomplete = () => { db.close(); resolve(request.result); };
      tx.onerror = () => { db.close(); reject(tx.error); };
    };
  });
}

// Caching is optional: any failure just means we fetch again.
export async function readCache(key) {
  try {
    const hit = await run("readonly", (store) => store.get(key));
    return hit && Date.now() - hit.time < MAX_AGE ? hit.data : null;
  } catch {
    return null;
  }
}

export async function writeCache(key, data) {
  try {
    await run("readwrite", (store) => store.put({ time: Date.now(), data }, key));
  } catch {
    /* storage full or blocked */
  }
}
