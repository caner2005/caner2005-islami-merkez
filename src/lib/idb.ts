// Kullanıcının PDF dosyaları için basit IndexedDB deposu
export type Kitap = { id: string; ad: string; boyut: number; eklendi: number; blob: Blob }
const open = () => new Promise<IDBDatabase>((res, rej) => {
  const r = indexedDB.open('idm-kutuphane', 1)
  r.onupgradeneeded = () => r.result.createObjectStore('kitap', { keyPath: 'id' })
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error)
})
const tx = async <T,>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest) => {
  const db = await open()
  return new Promise<T>((res, rej) => { const q = f(db.transaction('kitap', mode).objectStore('kitap')); q.onsuccess = () => res(q.result as T); q.onerror = () => rej(q.error) })
}
export const kitaplar = () => tx<Kitap[]>('readonly', s => s.getAll())
export const kitapEkle = (k: Kitap) => tx('readwrite', s => s.put(k))
export const kitapSil = (id: string) => tx('readwrite', s => s.delete(id))
