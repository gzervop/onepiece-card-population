// "My Personal Collection" and "Wishlist": the cards a visitor has, and the cards they want,
// kept on their device (localStorage). Share links carry a list in the address, so no account or server is needed.
import { createContext, useContext, useEffect, useState } from 'react'
import { cardCode } from './share-code'
export { COLLECTION_PATH, WISHLIST_PATH, cardCode } from './share-code'

export type ListKind = 'collection' | 'wishlist'
const KEYS: Record<ListKind, string> = { collection: 'opgrails-collection', wishlist: 'opgrails-wishlist' }
const NAME_KEY = 'opgrails-collection-name'

function load(key: string): string[] {
  try { const v = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(v) ? v.filter(x => typeof x === 'string') : [] } catch { return [] }
}
function loadName(): string { try { return localStorage.getItem(NAME_KEY) ?? '' } catch { return '' } }

/** The hash part of a share link: #n=<name>&c=<code>.<code>… */
export function shareHash(ids: string[], name: string): string {
  const p = new URLSearchParams()
  if (name.trim()) p.set('n', name.trim().slice(0, 40))
  p.set('c', ids.map(cardCode).join('.'))
  return '#' + p.toString()
}

/** Reads a shared list from the address hash; null when the address has none. Unknown codes are skipped. */
export function readShared(hash: string, byCode: Map<string, string>): { name: string; ids: string[] } | null {
  const p = new URLSearchParams(hash.replace(/^#/, ''))
  const c = p.get('c')
  if (c === null) return null
  const ids = [...new Set(c.split('.').map(x => byCode.get(x)).filter((x): x is string => !!x))]
  return { name: (p.get('n') ?? '').slice(0, 40), ids }
}

export interface CardList {
  ids: Set<string>
  has: (id: string) => boolean
  toggle: (id: string) => void
  addAll: (ids: string[]) => void
}
export interface Lists {
  collection: CardList
  wishlist: CardList
  /** The display name shown on shared pages. */
  name: string
  setName: (n: string) => void
  /** The last card taken off a list, for an undo button; cleared after a few seconds. */
  removed: { kind: ListKind; id: string } | null
  undo: () => void
}

function useStoredList(key: string) {
  const [list, setList] = useState<string[]>(() => load(key))
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(list)) } catch { /* storage unavailable */ } }, [key, list])
  // Keep tabs in step: adding a card in one tab shows in the others.
  useEffect(() => {
    const on = (e: StorageEvent) => { if (e.key === key) setList(load(key)) }
    window.addEventListener('storage', on)
    return () => window.removeEventListener('storage', on)
  }, [key])
  return [list, setList] as const
}

export function useListsState(): Lists {
  const [col, setCol] = useStoredList(KEYS.collection)
  const [wish, setWish] = useStoredList(KEYS.wishlist)
  const [name, setName] = useState(loadName)
  useEffect(() => { try { localStorage.setItem(NAME_KEY, name) } catch { /* storage unavailable */ } }, [name])
  const [removed, setRemoved] = useState<{ kind: ListKind; id: string; at: number } | null>(null)
  useEffect(() => {
    if (!removed) return
    const t = setTimeout(() => setRemoved(null), 6000)
    return () => clearTimeout(t)
  }, [removed])
  const colIds = new Set(col)
  const wishIds = new Set(wish)
  // A card added to the collection leaves the wishlist: you have it now.
  const got = (ids: string[]) => setWish(prev => prev.filter(x => !ids.includes(x)))
  return {
    collection: {
      ids: colIds,
      has: id => colIds.has(id),
      toggle: id => {
        if (colIds.has(id)) setRemoved({ kind: 'collection', id, at: Date.now() }); else got([id])
        setCol(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
      },
      addAll: add => { got(add); setCol(prev => [...prev, ...add.filter(x => !prev.includes(x))]) },
    },
    wishlist: {
      ids: wishIds,
      has: id => wishIds.has(id),
      toggle: id => {
        if (wishIds.has(id)) setRemoved({ kind: 'wishlist', id, at: Date.now() })
        setWish(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
      },
      addAll: add => setWish(prev => [...prev, ...add.filter(x => !prev.includes(x) && !colIds.has(x))]),
    },
    name,
    setName,
    removed: removed && { kind: removed.kind, id: removed.id },
    undo: () => {
      if (!removed) return
      const set = removed.kind === 'collection' ? setCol : setWish
      set(prev => prev.includes(removed.id) ? prev : [...prev, removed.id])
      setRemoved(null)
    },
  }
}

export const ListsContext = createContext<Lists | null>(null)
export function useLists(): Lists {
  const c = useContext(ListsContext)
  if (!c) throw new Error('useLists outside ListsContext')
  return c
}
