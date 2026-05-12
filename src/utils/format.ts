export const fmt = (n: number) => '¥' + Math.round(n).toLocaleString('zh-CN')
export const fmtShort = (n: number) => {
  if (n >= 10000) return '¥' + (n / 10000).toFixed(1) + '万'
  return fmt(n)
}
