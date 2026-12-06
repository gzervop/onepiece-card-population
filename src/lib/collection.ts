// "My Personal Collection": the cards a visitor has added, kept on their device (localStorage),
// and a share link that carries the collection in the address, so no account or server is needed.
import { createContext, useContext, useEffect, useState } from 'react'
import { cardCode } from './share-code'
export { COLLECTION_PATH, cardCode } from './share-code'

const KEY = 'opgrails-collection'
const NAME_KEY = 'opgrails-collection-name'
export function loadCollection(): string[] {
  try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v.filter(x => typeof x === 'string') : [] } catch { return [] }
}
export function loadName(): string { try { return localStorage.getItem(NAME_KEY) ?? '' } catch { return '' } }

/** The hash part of a share link: #n=<name>&c=<code>.<code>… */
export function shareHash(ids: string[], name: string): string {
  const p = new URLSearchParams()
  if (name.trim()) p.set('n', name.trim().slice(0, 40))
  p.set('c', ids.map(cardCode).join('.'))
  return '#' + p.toString()
}

/** Reads a shared collection from the address hash; null when the address has none. Unknown codes are skipped. */
export function readShared(hash: string, byCode: Map<string, string>): { name: string; ids: string[] } | null {
  const p = new URLSearchParams(hash.replace(/^#/, ''))
  const c = p.get('c')
  if (c === null) return null
  const ids = [...new Set(c.split('.').map(x => byCode.get(x)).filter((x): x is string => !!x))]
  return { name: (p.get('n') ?? '').slice(0, 40), ids }
}

export interface Collection {
  ids: Set<string>
  has: (id: string) => boolean
  toggle: (id: string) => void
  addAll: (ids: string[]) => void
  name: string
  setName: (n: string) => void
}

export function useCollectionState(): Collection {
  const [list, setList] = useState<string[]>(loadCollection)
  const [name, setName] = useState(loadName)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(list)) } catch { /* storage unavailable */ } }, [list])
  useEffect(() => { try { localStorage.setItem(NAME_KEY, name) } catch { /* storage unavailable */ } }, [name])
  // Keep tabs in step: adding a card in one tab shows in the others.
  useEffect(() => {
    const on = (e: StorageEvent) => { if (e.key === KEY) setList(loadCollection()) }
    window.addEventListener('storage', on)
    return () => window.removeEventListener('storage', on)
  }, [])
  const ids = new Set(list)
  return {
    ids,
    has: id => ids.has(id),
    toggle: id => setList(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]),
    addAll: add => setList(prev => [...prev, ...add.filter(x => !prev.includes(x))]),
    name,
    setName,
  }
}

export const CollectionContext = createContext<Collection | null>(null)
export function useCollection(): Collection {
  const c = useContext(CollectionContext)
  if (!c) throw new Error('useCollection outside CollectionContext')
  return c
}
