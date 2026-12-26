export const waktu = (t) => (t ? new Date(t).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '-')
export const jam = (t) => t.slice(0, 5)
