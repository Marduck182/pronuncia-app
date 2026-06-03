import famousLastWords from './famous-last-word.json'

const STORAGE_KEY = 'pronuncia_custom_songs'

export const builtinSongs = [famousLastWords]

export function getCustomSongs() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
  } catch {
    return []
  }
}

export function saveCustomSong(song) {
  const list = getCustomSongs()
  const idx = list.findIndex((s) => s.id === song.id)
  if (idx !== -1) list[idx] = song
  else list.push(song)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
}

export function deleteCustomSong(id) {
  const list = getCustomSongs().filter((s) => s.id !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
}

export function getAllSongs() {
  return [...builtinSongs, ...getCustomSongs()]
}

export function getSongById(id) {
  return getAllSongs().find((s) => s.id === id) ?? null
}

export function isBuiltin(id) {
  return builtinSongs.some((s) => s.id === id)
}

export function validateSong(data) {
  if (!data.title || typeof data.title !== 'string') return 'Falta el campo "title"'
  if (!data.youtubeId || typeof data.youtubeId !== 'string') return 'Falta el campo "youtubeId"'
  if (!Array.isArray(data.lyrics) || data.lyrics.length === 0)
    return '"lyrics" debe ser un array no vacío'
  if (!data.lyrics.every((l) => typeof l.text === 'string'))
    return 'Cada línea debe tener un campo "text"'
  return null
}

export function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}
