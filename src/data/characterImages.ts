export const CHAR_IMAGE_MAP: Record<string, string[]> = {
  sung: ['sung'],
  dokja: ['dokja'],
  shadow: ['shadow'],
  kakashi: ['kakashi'],
  naruto: ['naruto'],
  haru: ['haru'],
  sai: ['sai'],
  tsuku: ['tsuku'],
  kuro: ['kuro'],
  alice: ['alice'],
}

export const CHAR_STATES = ['idle', 'walk', 'skill', 'win', 'lose'] as const
export type CharState = (typeof CHAR_STATES)[number]

export function getCharDir(charId: string): string {
  return CHAR_IMAGE_MAP[charId]?.[0] || charId
}

export function getCharImg(charId: string, state: string): string {
  return `/characters/${getCharDir(charId)}/${state}.png`
}

export function getCharStateImgs(charId: string): string[] {
  return CHAR_STATES.map((state) => getCharImg(charId, state))
}
