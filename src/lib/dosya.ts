import { Capacitor } from '@capacitor/core'

/** Dosyayı kaydeder: web'de indirir, Android uygulamasında paylaş menüsünü açar (Galeri, Drive, WhatsApp…) */
export async function dosyaKaydet(ad: string, veri: Blob) {
  if (!Capacitor.isNativePlatform()) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(veri); a.download = ad; a.click(); return
  }
  const { Filesystem, Directory } = await import('@capacitor/filesystem')
  const { Share } = await import('@capacitor/share')
  const b64 = await new Promise<string>(r => { const f = new FileReader(); f.onload = () => r(String(f.result).split(',')[1]); f.readAsDataURL(veri) })
  const w = await Filesystem.writeFile({ path: ad, data: b64, directory: Directory.Cache })
  await Share.share({ title: ad, files: [w.uri], dialogTitle: 'Kaydet veya paylaş' })
}
