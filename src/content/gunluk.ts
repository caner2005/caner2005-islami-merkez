// Ana sayfadaki “Günün Ayeti” listesi
export const AYETLER: [number, number][] = [[2, 152], [2, 186], [2, 286], [3, 139], [3, 159], [6, 162], [9, 51], [13, 28], [14, 7], [16, 97], [16, 128], [17, 23], [20, 114], [21, 87], [29, 69], [33, 41], [39, 53], [40, 60], [49, 10], [49, 13], [55, 13], [57, 4], [64, 16], [2, 153], [93, 5], [94, 5], [94, 6], [103, 3], [2, 201], [3, 200], [8, 46]]
/** Yerel takvime göre gün numarası (her gün değişir) */
export const gunNo = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000)
