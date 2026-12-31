import { LESSONS } from './lessons.js'
import { proLesson } from './pro.js'
export const LEVELS = [
  { id: 'beginner', title: 'מתחילים', sub: 'חוקי המשחק והתנועות', piece: 'p' },
  { id: 'intermediate', title: 'בינוני', sub: 'פתיחה וטקטיקה', piece: 'n' },
  { id: 'advanced', title: 'מתקדם', sub: 'תכסיסים והקרבות', piece: 'r', locked: true },
  { id: 'expert', title: 'מומחה', sub: 'אסטרטגיה ומטים מיוחדים', piece: 'k', locked: true, adult: true }
]
const PIECE = { 'piece-values': 'q', 'special-moves': 'k', 'ladder-mate': 'r', 'checks-captures-threats': 'q', 'back-rank-mate': 'r', skewer: 'r', 'remove-defender': 'b', 'deflection-decoy': 'q', 'lucena-bridge': 'r', 'opposite-castling': 'k', 'philidor-defense-endgame': 'r', 'good-bad-bishop': 'b', 'minority-attack': 'p', 'board-and-pieces': 'q', 'pawn-soldier': 'p', rook: 'r', bishop: 'b', 'knight-horse': 'n', queen: 'q', king: 'k', 'check-and-checkmate': 'q', 'draw-and-stalemate': 'k', 'center-control': 'p', 'castling-king-safety': 'k', 'tactical-fork-double-attack': 'n', 'pin-and-x-ray-basics': 'b', 'pawn-weaknesses-and-holes': 'p', 'opening-files-and-heavy-pieces': 'r', 'pin-and-x-ray-tactic': 'b', 'zwischenzug-in-between-move': 'q', 'pawn-structure-and-outpost': 'p', 'sacrificial-line-opening': 'b', 'smothered-mate-pattern': 'n', 'discovered-check-and-tempo': 'n', 'outpost-knight-and-exchange-strategy': 'n', 'endgame-passed-pawn-and-opposition': 'k' }
export const pieceOf = id => PIECE[id] || 'p'
export const lessonsOf = (id, mode) => mode === 'adults' ? (LESSONS[id] || []).map(proLesson) : LESSONS[id] || []
export const levelsFor = kids => LEVELS.filter(l => !(kids && l.adult))
