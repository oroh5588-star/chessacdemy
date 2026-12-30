import { useCallback, useEffect, useRef } from 'react'
import EngineWorker from './engine.worker.js?worker&inline'

// המחשב חושב ברקע, כדי שהמסך לא יקפא. בלי Worker הוא חושב כאן, לזמן קצר יותר.
export function useEngine() {
  const w = useRef(null), wait = useRef(new Map()), n = useRef(0)
  useEffect(() => {
    try {
      w.current = new EngineWorker()
      w.current.onmessage = e => { wait.current.get(e.data.id)?.(e.data.move); wait.current.delete(e.data.id) }
      w.current.onerror = () => { w.current = null }
    } catch { w.current = null }
    return () => w.current?.terminate()
  }, [])
  return useCallback((fen, level, seen) => new Promise(done => {
    if (w.current) { const id = ++n.current; wait.current.set(id, done); w.current.postMessage({ id, fen, level, seen }) }
    else setTimeout(async () => { const { think } = await import('./engine.js'); done(think(fen, level === 'grandmaster' ? 'hard' : level, seen)) }, 30)
  }), [])
}
