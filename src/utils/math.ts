export const rnd = (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a
export const pick = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)]
export const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))
export const clamp = (v: number, mn: number, mx: number) => Math.max(mn, Math.min(mx, v))
