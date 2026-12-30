import { think } from './engine.js'
onmessage = e => { const { id, fen, level, seen } = e.data; postMessage({ id, move: think(fen, level, seen) }) }
