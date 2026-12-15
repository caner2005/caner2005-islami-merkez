import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'io.github.caner2005.islamimerkez',
  appName: 'İslami Dijital Merkez',
  webDir: 'dist',
  android: { backgroundColor: '#0f6b47' },
  plugins: { LocalNotifications: { smallIcon: 'ic_stat_icon', iconColor: '#0f6b47' } },
}
export default config
