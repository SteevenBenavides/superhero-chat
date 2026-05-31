/* HeroChat – RUM con web-vitals (Actividad 5) */
import { onLCP, onINP, onCLS } from 'https://unpkg.com/web-vitals@4/dist/web-vitals.attribution.js';

const DB_NAME    = 'SuperChatRUM';
const DB_VERSION = 1;
const STORE_NAME = 'vitals';

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = e => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { autoIncrement: true });
        store.createIndex('name',      'name',      { unique: false });
        store.createIndex('timestamp', 'timestamp', { unique: false });
      }
    };
    req.onsuccess = e => resolve(e.target.result);
    req.onerror   = e => reject(e.target.error);
  });
}

async function saveVital(metric) {
  const record = {
    name:      metric.name,
    value:     metric.value,
    rating:    metric.rating,
    delta:     metric.delta,
    id:        metric.id,
    timestamp: new Date().toISOString(),
    url:       location.href
  };

  const emoji = record.rating === 'good' ? '✅' : record.rating === 'needs-improvement' ? '⚠️' : '❌';
  console.log(
    `%c[RUM] ${emoji} ${record.name}`,
    'font-weight:bold; color:#3498db',
    `| valor: ${record.value.toFixed(2)} | rating: ${record.rating}`
  );

  try {
    const db    = await openDB();
    const tx    = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).add(record);
    await new Promise((res, rej) => { tx.oncomplete = res; tx.onerror = () => rej(tx.error); });
    console.log(`%c[RUM] 💾 ${record.name} guardado en IndexedDB`, 'color:#7986cb');
  } catch (err) {
    console.error('[RUM] Error IndexedDB:', err);
  }
}

onLCP(saveVital);
onINP(saveVital);
onCLS(saveVital);

console.log('%c[RUM] 🚀 SuperChat Web Vitals activo → LCP · INP · CLS', 'font-weight:bold; color:#3498db');

export async function getAllVitals() {
  const db    = await openDB();
  const tx    = db.transaction(STORE_NAME, 'readonly');
  return new Promise((resolve, reject) => {
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror   = () => reject(req.error);
  });
}

window.SuperChatRUM = { getAllVitals };