import { Capacitor } from '@capacitor/core'
import { getLS, useLocal } from './store'

/** Telefonun paylaş menüsünü açar; desteklenmiyorsa metni panoya kopyalar */
export async function paylas(metin: string, baslik = 'İslami Dijital Merkez') {
  try {
    if (Capacitor.isNativePlatform()) { const { Share } = await import('@capacitor/share'); await Share.share({ title: baslik, text: metin, dialogTitle: 'Paylaş' }); return }
    if (navigator.share) { await navigator.share({ title: baslik, text: metin }); return }
    await navigator.clipboard.writeText(metin); alert('Metin panoya kopyalandı. İstediğiniz yere yapıştırabilirsiniz.')
  } catch (e) { if ((e as Error).name !== 'AbortError' && !/cancel/i.test(String((e as Error).message))) alert('Paylaşılamadı.') }
}

export type Not = { k: string; baslik: string; metin: string; t: number; link: string }
export function useNotlar() {
  const [notlar, setNotlar] = useLocal<Record<string, Not>>('notlar', {})
  const kaydet = (n: Omit<Not, 't'>) => {
    const y = { ...getLS<Record<string, Not>>('notlar', {}) } // diğer düğmelerin kayıtlarını ezmemek için güncel veriyi oku
    if (n.metin.trim()) y[n.k] = { ...n, t: Date.now() }; else delete y[n.k]
    setNotlar(y)
  }
  return { notlar, kaydet }
}
