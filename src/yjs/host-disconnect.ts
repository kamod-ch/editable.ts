interface HostDisconnectEntry {
  host: HTMLElement
  onDisconnect: () => void
}

interface DocumentDisconnectBucket {
  observer: MutationObserver
  entries: Set<HostDisconnectEntry>
}

const buckets = new WeakMap<Document, DocumentDisconnectBucket>()

/**
 * One document-level observer for every collaborative host.
 * Returns an idempotent unsubscribe function.
 */
export function observeHostDisconnect(host: HTMLElement, onDisconnect: () => void): () => void {
  if (typeof MutationObserver === 'undefined') return () => {}
  const doc = host.ownerDocument
  const root = doc?.documentElement
  if (!doc || !root) return () => {}

  let bucket = buckets.get(doc)
  if (!bucket) {
    const entries = new Set<HostDisconnectEntry>()
    const observer = new MutationObserver(() => {
      for (const entry of entries) {
        if (entry.host.isConnected) continue
        entries.delete(entry)
        entry.onDisconnect()
      }
      if (entries.size === 0) {
        observer.disconnect()
        buckets.delete(doc)
      }
    })
    observer.observe(root, { childList: true, subtree: true })
    bucket = { observer, entries }
    buckets.set(doc, bucket)
  }

  const entry: HostDisconnectEntry = { host, onDisconnect }
  bucket.entries.add(entry)

  let removed = false
  return () => {
    if (removed) return
    removed = true
    const current = buckets.get(doc)
    if (!current) return
    current.entries.delete(entry)
    if (current.entries.size > 0) return
    current.observer.disconnect()
    buckets.delete(doc)
  }
}
