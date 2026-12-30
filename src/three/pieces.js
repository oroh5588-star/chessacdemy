// הכלים התלת־ממדיים: כלים מחורטים (סיבוב של פרופיל) ופרש מגולף
import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export const THEMES = {
  kids: { w: ['#fff3d6', 0.25, 1], b: ['#e3260f', 0.22, 1], fat: 1.16, faces: true, lt: '#ffe9ae', dk: '#1f9c62', edge: '#ff9b3d', grain: 0 },
  teens: { w: ['#f4ecd8', 0.18, 1], b: ['#0f5a6c', 0.16, 1], fat: 1, lt: '#eef2e8', dk: '#4f9aa1', edge: '#0f4756', grain: 0 },
  adults: { w: ['#e6c48c', 0.34, 0.6], b: ['#2b1512', 0.26, 0.8], fat: 1, lt: '#dcb67c', dk: '#6b3517', edge: '#3b1a0d', grain: 1 }
}
export function material(theme, color) {
  const [c, roughness, clearcoat] = THEMES[theme][color]
  return new T.MeshPhysicalMaterial({ color: c, roughness, clearcoat, clearcoatRoughness: 0.18, envMapIntensity: color === 'b' && theme === 'adults' ? 1.6 : 1 })
}
const BASE = [[0, 0], [0.37, 0], [0.4, 0.03], [0.4, 0.09], [0.37, 0.13], [0.34, 0.145], [0.345, 0.18], [0.32, 0.22], [0.27, 0.25], [0.25, 0.27]]
const ring = (r, y, t = 0.035) => [[r - 0.05, y - t], [r, y - t * 0.6], [r + 0.012, y], [r, y + t * 0.6], [r - 0.05, y + t]]
const PROFILE = {
  p: [...BASE, [0.17, 0.36], [0.125, 0.5], [0.115, 0.58], ...ring(0.2, 0.63), [0.1, 0.68]],
  r: [...BASE, [0.22, 0.36], [0.19, 0.55], [0.185, 0.68], ...ring(0.255, 0.73), [0.24, 0.78], [0.27, 0.84], [0.275, 0.98], [0.2, 0.98], [0.19, 0.9], [0, 0.9]],
  b: [...BASE, [0.18, 0.38], [0.13, 0.56], [0.115, 0.7], ...ring(0.21, 0.75), [0.13, 0.8], ...ring(0.16, 0.835, 0.02), [0.1, 0.86], [0.15, 0.92], [0.185, 1], [0.175, 1.09], [0.12, 1.2], [0.05, 1.28], [0, 1.3]],
  q: [...BASE, [0.21, 0.36], [0.15, 0.56], [0.125, 0.8], [0.13, 0.9], ...ring(0.225, 0.95), [0.14, 1], ...ring(0.18, 1.035, 0.02), [0.13, 1.07], [0.15, 1.17], [0.2, 1.3], [0.24, 1.38], [0.2, 1.39], [0.16, 1.35], [0.1, 1.4], [0, 1.43]],
  k: [...BASE, [0.22, 0.36], [0.165, 0.56], [0.135, 0.85], [0.14, 0.97], ...ring(0.24, 1.02), [0.15, 1.07], ...ring(0.195, 1.105, 0.022), [0.14, 1.14], [0.16, 1.24], [0.215, 1.4], [0.235, 1.47], [0.22, 1.5], [0.17, 1.53], [0.09, 1.59], [0, 1.6]],
  n: [...BASE, [0.24, 0.3], [0, 0.31]]
}
const ball = (r, x, y, z = 0) => new T.SphereGeometry(r, 24, 18).translate(x, y, z)
function horse() {
  const s = new T.Shape()
  s.moveTo(0.25, 0.27); s.bezierCurveTo(0.3, 0.6, 0.3, 0.95, 0.06, 1.12); s.lineTo(0.05, 1.27); s.quadraticCurveTo(-0.03, 1.22, -0.07, 1.12)
  s.bezierCurveTo(-0.16, 1.07, -0.24, 0.95, -0.37, 0.83); s.bezierCurveTo(-0.42, 0.77, -0.38, 0.68, -0.31, 0.68); s.bezierCurveTo(-0.24, 0.68, -0.2, 0.76, -0.08, 0.75)
  s.bezierCurveTo(0, 0.6, -0.22, 0.5, -0.21, 0.27); s.closePath()
  const g = new T.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.045, bevelOffset: -0.035, bevelSegments: 8, curveSegments: 20 }).translate(0, 0, -0.05)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) { // עבה בבסיס, צר באף ובאוזניים
    const y = p.getY(i), x = p.getX(i); p.setZ(i, p.getZ(i) * (1.45 - 0.75 * T.MathUtils.smoothstep(y, 0.3, 1.25)) * (x < -0.2 && y > 0.6 ? 0.85 : 1))
  }
  g.deleteAttribute('normal'); g.deleteAttribute('uv')
  const mane = []
  for (let i = 0; i < 7; i++) { const t = i / 6, a = 0.1 + t * 0.95; mane.push(new T.SphereGeometry(0.075 - t * 0.012, 14, 10).scale(0.75, 1.15, 0.8).translate(0.1 + Math.sin(a * 1.55) * 0.185, 1.12 - t * 0.68, 0)) }
  return [g, ...mane]
}
const cache = {}
export function geometry(type) {
  if (cache[type]) return cache[type]
  const parts = [new T.LatheGeometry(PROFILE[type].map(([x, y]) => new T.Vector2(Math.max(x, 0.0001), y)), 56)]
  if (type === 'p') parts.push(ball(0.19, 0, 0.8))
  if (type === 'b') parts.push(ball(0.05, 0, 1.33))
  if (type === 'k') parts.push(ball(0.075, 0, 1.65))
  if (type === 'q') { for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; parts.push(ball(0.045, Math.cos(a) * 0.225, 1.41, Math.sin(a) * 0.225)) } parts.push(ball(0.06, 0, 1.47)) }
  if (type === 'r') for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2, s = new T.Shape(); s.absarc(0, 0, 0.275, a, a + 0.68); s.absarc(0, 0, 0.2, a + 0.68, a, true)
    parts.push(new T.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false, curveSegments: 8 }).rotateX(-Math.PI / 2).translate(0, 0.97, 0))
  }
  if (type === 'n') parts.push(...horse())
  const flat = parts.map(g => { const x = g.index ? g.toNonIndexed() : g; x.deleteAttribute('uv'); if (!x.attributes.normal) x.computeVertexNormals(); return x })
  return cache[type] = mergeGeometries(flat)
}
const FACE = { p: [0.84, 0.17, 0.065], r: [0.6, 0.21, 0.08], b: [1.02, 0.17, 0.07], q: [1.2, 0.15, 0.075], k: [1.33, 0.18, 0.08] }
export function piece(type, color, theme, mat = material(theme, color)) {
  const g = new T.Group(), th = THEMES[theme], m = new T.Mesh(geometry(type), mat)
  m.castShadow = m.receiveShadow = true; g.add(m); m.scale.set(th.fat, 1, th.fat)
  if (type === 'n' || !th.faces) { if (type === 'n') { // עיניים לפרש
      const eye = new T.MeshStandardMaterial({ color: th.faces ? '#fff' : color === 'w' ? '#2a1810' : '#e9cf9f', roughness: 0.2 }), pup = new T.MeshStandardMaterial({ color: '#14203f', roughness: 0.1 })
      for (const z of [1, -1]) { const e = new T.Mesh(ball(th.faces ? 0.075 : 0.026, -0.12, 0.97, z * (th.faces ? 0.13 : 0.125)), eye); g.add(e); if (th.faces) g.add(new T.Mesh(ball(0.042, -0.145, 0.975, z * 0.185), pup)) }
    } return g }
  const [y, z, r] = FACE[type], white = new T.MeshStandardMaterial({ color: '#fff', roughness: 0.15 }), dark = new T.MeshStandardMaterial({ color: '#14203f', roughness: 0.1 })
  const face = new T.Group()
  for (const x of [-0.085, 0.085]) { face.add(new T.Mesh(ball(r, x, y, z), white), new T.Mesh(ball(r * 0.56, x * 0.9, y + 0.005, z + r * 0.62), dark), new T.Mesh(ball(r * 0.18, x * 0.9 + 0.018, y + 0.025, z + r * 1.13), white)) }
  const smile = new T.Mesh(new T.TorusGeometry(0.06, 0.014, 8, 20, Math.PI).rotateZ(Math.PI).translate(0, y - r - 0.02, z + (type === 'r' ? 0.055 : 0.03)), dark)
  face.add(smile); g.add(face); g.userData.face = face
  return g
}
// מרקם עץ או צבע חלק ללוח
export function squareTexture(theme) {
  const th = THEMES[theme], n = 1024, c = document.createElement('canvas'), x = c.getContext('2d'), q = n / 8; c.width = c.height = n
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const dark = (r + f) % 2; x.save(); x.beginPath(); x.rect(f * q, r * q, q, q); x.clip(); x.fillStyle = dark ? th.dk : th.lt; x.fillRect(f * q, r * q, q, q)
    if (th.grain) for (let i = 0; i < 46; i++) { const y = r * q + rnd() * q, a = rnd() * 9 - 4; x.strokeStyle = dark ? `rgb(25 8 2/${rnd() * 0.3})` : `rgb(120 65 20/${rnd() * 0.22})`; x.lineWidth = 0.6 + rnd() * 2; x.beginPath(); x.moveTo(f * q, y); x.bezierCurveTo(f * q + q / 3, y + a, f * q + q / 1.5, y - a, f * q + q, y + a / 2); x.stroke() }
    x.restore()
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t
}
