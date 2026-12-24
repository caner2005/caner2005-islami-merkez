import { Coins, Droplets, GraduationCap, Heart, HeartPulse, MoonStar, Plane, Scale, ShieldCheck, Sparkles, Sprout, Star, Store, Sun, Users, AudioLines, AudioWaveform, BookUser, Headphones, MessageCircleQuestion, Baby, BookA, BookCheck, BookMarked, BookOpen, Brain, CalendarDays, HandCoins, HandHeart, House, Landmark, Languages, Library, NotebookPen, Palette, ScrollText, Settings, Trophy, type LucideProps } from 'lucide-react'
import type { ComponentType } from 'react'

/** Lucide çizgi stiline uygun cami ikonu */
function Cami({ size = 24, strokeWidth = 2, ...p }: LucideProps) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...(p as object)}>
    <path d="M12 2v2" /><path d="M7 13a5 5 0 0 1 10 0" /><path d="M12 4c-1.5 1.6-5 3.3-5 7h10c0-3.7-3.5-5.4-5-7Z" />
    <path d="M4 22V10l-1-2h2l-1 2" /><path d="M20 22V10l-1-2h2l-1 2" /><path d="M6 22v-9h12v9" /><path d="M10 22v-4a2 2 0 0 1 4 0v4" /><path d="M2 22h20" />
  </svg>
}

/** Kâbe ikonu */
function Kabe({ size = 24, strokeWidth = 2, ...p }: LucideProps) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...(p as object)}>
    <path d="M12 2.5l9 3.5v12l-9 3.500-9-3.500V6z" /><path d="M3 6l9 3.500L21 6M12 9.500v12" /><path d="M3 10l9 3.500 9-3.500" />
  </svg>
}

const IKON: Record<string, [ComponentType<LucideProps>, string]> = {
  '/': [House, '#0f6b47'], '/hac': [Kabe, '#3a3226'], '/mezhep': [Scale, '#0b7a5e'],
  '/kuran': [BookOpen, '#0f6b47'], '/mushaf': [BookMarked, '#13795b'], '/hatim': [BookCheck, '#1d8a5f'],
  '/hadis': [ScrollText, '#8a6a1f'], '/dua': [HandHeart, '#2f7d6d'], '/namaz': [Cami, '#0d5c55'],
  '/hafizlik': [Brain, '#5b4b9a'], '/tecvid': [AudioLines, '#1e6a8a'], '/tarih': [Landmark, '#8a4f2a'],
  '/yarisma': [Trophy, '#b8860b'], '/tasarim': [Palette, '#a3456b'], '/kutuphane': [Library, '#6b5a2e'],
  '/kelime': [Languages, '#2b6f9e'], '/terimler': [BookA, '#4a6b2a'], '/takvim': [CalendarDays, '#9a3f3f'],
  '/elifba': [Baby, '#d0732a'], '/zekat': [HandCoins, '#a57d12'], '/notlar': [NotebookPen, '#55606e'], '/fetva': [MessageCircleQuestion, '#7a4f9a'], '/ezgi': [AudioWaveform, '#1f7a8c'], '/kissalar': [BookUser, '#6b8e23'], '/meal-dinle': [Headphones, '#b0552d'], '/ayarlar': [Settings, '#55606e'],
}

/** Mezhep hükümleri sayfasındaki konu kareleri */
const KONU: Record<string, [ComponentType<LucideProps>, string]> = {
  'Namaz': [Cami, '#0d5c55'], 'Oruç': [MoonStar, '#5b4b9a'], 'Temizlik': [Droplets, '#1e6a8a'], 'Zekât ve Sadaka': [HandCoins, '#a57d12'],
  'Hac ve Umre': [Plane, '#2b6f9e'], 'Kurban, Adak ve Yemin': [Star, '#8a4f2a'], 'Kur\'an': [BookOpen, '#0f6b47'], 'İnanç': [Sparkles, '#7a4f9a'],
  'Aile': [Heart, '#a3456b'], 'Kadın ve İbadet': [Users, '#b0552d'], 'Ticaret ve Faiz': [Store, '#6b5a2e'], 'Helal ve Haram': [ShieldCheck, '#4a6b2a'],
  'Günlük Hayat': [Sun, '#d0732a'], 'Ahlak': [HandHeart, '#2f7d6d'], 'Sağlık ve Tıp': [HeartPulse, '#9a3f3f'], 'Gençlik ve Eğitim': [GraduationCap, '#1f7a8c'], 'Ölüm ve Cenaze': [Sprout, '#55606e'],
}
export function KonuIkon({ konu }: { konu: string }) {
  const [I, renk] = KONU[konu] || [Coins, '#55606e']
  return <span className="ikon-kutu" style={{ background: `linear-gradient(135deg, ${renk}, ${renk}cc)` }}><I size={24} strokeWidth={1.8} color="#fff" /></span>
}

export function ModulIkon({ path, size = 20, kutu = false }: { path: string; size?: number; kutu?: boolean }) {
  const [I, renk] = IKON[path] || IKON['/']
  if (!kutu) return <I size={size} strokeWidth={2} style={{ color: renk, flexShrink: 0 }} className="mi" />
  return <span className="ikon-kutu" style={{ background: `linear-gradient(135deg, ${renk}, ${renk}cc)` }}><I size={size} strokeWidth={1.8} color="#fff" /></span>
}
