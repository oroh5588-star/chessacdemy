// לוח תלת־ממדי חי: סיבוב בגרירה, כלים שזזים, קופצים ומגיבים ללחיצה
import * as T from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { THEMES, material, piece, squareTexture } from './pieces.js'

const at = s => [s.charCodeAt(0) - 100.5, 4.5 - s[1]]
const ease = t => t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2
const LIGHT = { kids: ['#fff3d0', 2.5, '#8fd0ff', 0.42], teens: ['#ffe2b8', 2.8, '#9ad7e0', 0.42], adults: ['#ffd9a0', 3.3, '#c25a6c', 0.42] }

export class World {
  constructor(box, theme, { cast, onPoke, onSquare, tilt = 0.62, dist = 13.6, spin = 0.5, look = 0, side = 0, wide = 1.12 } = {}) {
    this.box = box; this.theme = theme; this.onPoke = onPoke; this.onSquare = onSquare; this.dotList = []; this.aim = new T.Vector3(0, look, 0); this.zoom = 1; this.tilt = tilt; this.dist = dist; this.spin = spin; this.goal = spin; this.look = look; this.side = side; this.wide = wide; this.jobs = []; this.men = new Map(); this.marks = []; this.calm = matchMedia('(prefers-reduced-motion:reduce)').matches
    const r = this.r = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' })
    this.ratio = Math.min(devicePixelRatio, 2); r.setPixelRatio(this.ratio); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 0.95; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap
    box.append(r.domElement); r.domElement.setAttribute('aria-hidden', 'true')
    const s = this.s = new T.Scene(), [kc, ki, rc, ei] = LIGHT[theme]; this.cam = new T.PerspectiveCamera(32, 1, 0.1, 80)
    const pm = new T.PMREMGenerator(r); this.env = pm.fromScene(new RoomEnvironment(), 0.04); s.environment = this.env.texture; s.environmentIntensity = ei; pm.dispose()
    const k = new T.DirectionalLight(kc, ki); k.position.set(-6, 10, 5); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); Object.assign(k.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, far: 30 }); k.shadow.radius = 5; k.shadow.normalBias = 0.06; k.shadow.bias = -0.0004; s.add(k)
    const rim = new T.DirectionalLight(rc, 2.2); rim.position.set(7, 5, -8); s.add(rim)
    this.root = new T.Group(); s.add(this.root); this.mats = { w: material(theme, 'w'), b: material(theme, 'b') }
    cast ? this.island(cast) : this.board()
    this.ray = new T.Raycaster(); this.bind(); this.size()
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(box)
    this.seen = true; this.io = new IntersectionObserver(e => { this.seen = e[0].isIntersecting }); this.io.observe(box)
    let last = 0, slow = 0
    r.setAnimationLoop(t => { if (!this.seen || document.hidden) { last = 0; return } const d = last ? t - last : 16; last = t; slow = d > 45 ? slow + 1 : Math.max(0, slow - 1); if (slow > 25 && this.ratio > 1) { this.ratio = 1; r.setPixelRatio(1); slow = 0 } this.tick(t / 1000, Math.min(d, 60) / 1000) })
  }
  mesh(g, m, y = 0) { const x = new T.Mesh(g, m); x.position.y = y; x.receiveShadow = x.castShadow = true; this.root.add(x); return x }
  board() {
    const th = THEMES[this.theme], edge = new T.MeshPhysicalMaterial({ color: th.edge, roughness: 0.35, clearcoat: 0.7, clearcoatRoughness: 0.25 })
    this.mesh(new RoundedBoxGeometry(9.1, 0.55, 9.1, 5, 0.16), edge, -0.3)
    const top = this.mesh(new T.PlaneGeometry(8, 8).rotateX(-Math.PI / 2), new T.MeshPhysicalMaterial({ map: squareTexture(this.theme), roughness: 0.32, clearcoat: 0.5, clearcoatRoughness: 0.3 }), -0.018); top.castShadow = false
    const line = this.mesh(new T.PlaneGeometry(8.14, 8.14).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: this.theme === 'adults' ? '#d9b45f' : '#fff', metalness: this.theme === 'adults' ? 1 : 0, roughness: 0.35 }), -0.0215); line.castShadow = false
  }
  island(list) {
    const c = (rt, rb, h, col, y) => this.mesh(new T.CylinderGeometry(rt, rb, h, 64), new T.MeshPhysicalMaterial({ color: col, roughness: 0.85 }), y)
    c(5, 4.8, 0.5, '#57c667', -0.25); c(4.75, 3.2, 1.1, '#e08b4a', -1); c(3.15, 1, 1.2, '#b9622f', -2.1)
    this.show = true; this.look3 = e => { this.eye = e.clientX / innerWidth * 2 - 1 }; addEventListener('pointermove', this.look3)
    const tex = squareTexture('kids'); tex.repeat.set(0.75, 0.75); const d = this.mesh(new T.CircleGeometry(4.2, 64).rotateX(-Math.PI / 2), new T.MeshPhysicalMaterial({ map: tex, roughness: 0.7 }), 0.01); d.castShadow = false
    list.forEach(([t, col, x, z, sc, ry = 0], i) => { const g = this.add('c' + i, t, col); g.position.set(x, 0, z); g.scale.setScalar(sc); g.rotation.y = ry; g.userData.ry = ry; g.userData.idle = i * 1.7 })
  }
  add(id, t, c) { const g = piece(t, c, this.theme, this.mats[c]); g.userData.t = t; g.userData.id = id; if (t === 'n') g.rotation.y = c === 'w' ? -0.6 : 0.6; else if (c === 'b' && this.theme !== 'kids') g.rotation.y = Math.PI; this.root.add(g); this.men.set(id, g); return g }
  set(fen, drop) {
    this.jobs = []; this.star = null; this.held = null; this.clear(); for (const g of this.men.values()) this.root.remove(g); this.men.clear()
    fen.split(' ')[0].split('/').forEach((row, i) => { let f = 0; for (const ch of row) { if (+ch) { f += +ch; continue } const s = 'abcdefgh'[f] + (8 - i), g = this.add(s, ch.toLowerCase(), ch === ch.toLowerCase() ? 'b' : 'w'), [x, z] = at(s); g.position.set(x, 0, z); f++
      if (drop && !this.calm) { const wait = (f + i) * 0.045; g.position.y = 6; g.visible = false; this.job(0.55, t => { g.visible = true; g.position.y = 6 * (1 - Math.min(1, t * 1.25)) ** 2 + Math.max(0, Math.sin((t - 0.8) * 15.7)) * 0.12 * (t > 0.8) }, () => { g.position.y = 0 }, wait) } } })
  }
  job(d, f, end, wait = 0) { this.jobs.push({ t: -wait, d, f, end }) }
  // m הוא מהלך של chess.js
  move(m, dur = 0.75) {
    const go = (a, b, hop) => { const g = this.men.get(a); if (!g) return; this.men.delete(a); this.men.set(b, g); g.userData.id = b; if (this.held === g) this.held = null; const y0 = g.position.y, [x0, z0] = at(a), [x1, z1] = at(b), up = hop || (g.userData.t === 'n' ? 1.7 : 0.55); this.job(dur, t => { const e = ease(t); g.position.set(x0 + (x1 - x0) * e, y0 * (1 - e) + Math.sin(Math.PI * e) * up, z0 + (z1 - z0) * e) }, () => { g.position.set(x1, 0, z1); if (m.promotion && b === m.to) { this.root.remove(g); const q = this.add(b, m.promotion, m.color); q.position.set(x1, 0, z1); this.pop(q) } }); return g }
    const eaten = m.captured && (m.flags.includes('e') ? m.to[0] + m.from[1] : m.to)
    if (eaten) { const v = this.men.get(eaten); this.men.delete(eaten); if (v && this.onSquare && !this.calm) { const { x, z } = v.position, y = v.rotation.y, dx = x < 0 ? -1 : 1; this.job(0.95, t => { v.position.set(x + dx * t * (8 - Math.abs(x)), Math.sin(Math.PI * Math.min(1, t * 0.85)) * 3.2, z + t * 1.2); v.rotation.set(t * 4, y + t * 7, -dx * t * 5); v.scale.setScalar(t > 0.7 ? Math.max(0.01, (1 - t) / 0.3) : 1) }, () => this.root.remove(v), dur * 0.7) } else if (v) { const y = v.rotation.y; this.job(0.45, t => { v.position.y = t * 1.1; v.rotation.y = y + t * 3; v.scale.setScalar(Math.max(0.01, 1 - t)) }, () => this.root.remove(v), dur * 0.55) } }
    go(m.from, m.to)
    if (m.flags.includes('k')) go('h' + m.from[1], 'f' + m.from[1], 1.6); if (m.flags.includes('q')) go('a' + m.from[1], 'd' + m.from[1], 1.6)
  }
  pop(g) { const s = g.scale.x; this.job(0.5, t => g.scale.setScalar(s * (0.3 + 0.7 * t + Math.sin(t * Math.PI) * 0.35)), () => g.scale.setScalar(s)) }
  fall(sq) { const g = this.men.get(sq); if (g) this.job(1, t => { g.rotation.z = -1.42 * ease(t); g.position.y = 0.36 * ease(t) }) }
  jump(g) {
    if (g.userData.busy) return; g.userData.busy = true; const s = g.scale.x, y = g.rotation.y
    this.job(0.85, t => { const h = Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 0.12) / 0.7))), sq = t < 0.12 ? 1 - t * 1.6 : t > 0.82 ? 0.8 + (t - 0.82) * 1.1 : 1 + h * 0.08; g.position.y = h * (this.show ? 0.8 : 1.5) * s; g.scale.set(s * (2 - sq), s * sq, s * (2 - sq)); g.rotation.y = y + (this.theme === 'adults' ? 0 : Math.PI * 2 * ease(t)) }, () => { g.position.y = 0; g.scale.setScalar(s); g.rotation.y = y; g.userData.busy = false })
  }
  // שתי דמויות מתחלפות במקומות בקפיצה
  swap() {
    const l = [...this.men.values()].filter(g => !g.userData.busy); if (l.length < 2) return
    const a = l.splice(Math.floor(Math.random() * l.length), 1)[0], b = l[Math.floor(Math.random() * l.length)]
    for (const [g, o, up] of [[a, b, 1.15], [b, a, 0.45]]) { g.userData.busy = true; const x0 = g.position.x, z0 = g.position.z, x1 = o.position.x, z1 = o.position.z; this.job(1.1, t => { const e = ease(t); g.position.set(x0 + (x1 - x0) * e, Math.sin(Math.PI * e) * up, z0 + (z1 - z0) * e) }, () => { g.position.set(x1, 0, z1); g.userData.busy = false }) }
  }
  party() { [...this.men.values()].forEach((g, i) => setTimeout(() => this.jump(g), i * 110)) }
  // לוח משחק: כלי מורם, נקודות יעד, סיבוב לצד השחקן וסיום במט
  lift(s) { const old = this.held; this.held = s ? this.men.get(s) : null; if (old && old !== this.held && !this.jobs.some(j => j.g === old)) { const y = old.position.y; this.job(0.16, t => { if (old.position.y <= y) old.position.y = y * (1 - t) }) } }
  dots(list) { for (const [q, eat] of list) { const m = new T.Mesh((eat ? new T.RingGeometry(0.39, 0.48, 40) : new T.CircleGeometry(0.17, 32)).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: eat ? '#ff4a33' : '#1fae5b', transparent: true, opacity: 0, depthWrite: false })), [x, z] = at(q); m.position.set(x, 0.012, z); m.userData.top = 0.95; this.root.add(m); this.marks.push(m) } }
  turn(a) { const c = Math.PI * 2; this.goal = a + Math.round((this.goal - a) / c) * c }
  finale(s) { this.fall(s); if (!this.calm) this.star = at(s) }
  clear() { for (const m of this.marks) { this.root.remove(m); m.geometry.dispose(); m.material.dispose() } this.marks = [] }
  mark(squares, color = '#ffb52e', top = 0.62) {
    for (const q of squares) { const m = new T.Mesh(new T.PlaneGeometry(0.94, 0.94).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false })), [x, z] = at(q); m.position.set(x, 0.006, z); m.userData.top = top; this.root.add(m); this.marks.push(m) }
  }
  bind() {
    const e = this.r.domElement; let from = null
    const hit = ev => { const b = e.getBoundingClientRect(); this.ray.setFromCamera(new T.Vector2((ev.clientX - b.left) / b.width * 2 - 1, 1 - (ev.clientY - b.top) / b.height * 2), this.cam); let o = this.ray.intersectObjects([...this.men.values()])[0]?.object; while (o && !o.userData.id) o = o.parent; return o }
    const flat = new T.Plane(new T.Vector3(0, 1, 0), 0), spot = new T.Vector3(), square = ev => { // כל מה שמתחת לאצבע: הכלים מהקרוב לרחוק, ובסוף המשבצת עצמה
      hit(ev); const l = this.ray.intersectObjects([...this.men.values()]).map(h => { let o = h.object; while (o && !o.userData.id) o = o.parent; return o?.userData.id })
      if (this.ray.ray.intersectPlane(flat, spot)) { const f = Math.floor(spot.x + 4), r = Math.floor(4 - spot.z); if (f >= 0 && f < 8 && r >= 0 && r < 8) l.push('abcdefgh'[f] + (r + 1)) }
      return [...new Set(l)].filter(Boolean)
    }
    e.style.touchAction = 'pan-y'
    e.addEventListener('pointerdown', ev => { from = [ev.clientX, this.goal, 0]; try { e.setPointerCapture(ev.pointerId) } catch { /* לא נתמך */ } })
    e.addEventListener('pointermove', ev => { if (from) { from[2] = Math.max(from[2], Math.abs(ev.clientX - from[0])); this.goal = from[1] + (ev.clientX - from[0]) * 0.008 } else if (ev.pointerType === 'mouse') e.style.cursor = hit(ev) ? 'pointer' : 'grab' })
    e.addEventListener('pointerup', ev => { if (from && from[2] < 7 && this.onSquare) this.onSquare(square(ev)); else if (from && from[2] < 7) { const g = hit(ev); if (g) { this.jump(g); this.onPoke?.(g.userData.t) } } from = null })
    e.addEventListener('pointercancel', () => { from = null })
  }
  size() { const { clientWidth: w, clientHeight: h } = this.box; if (!w || !h) return; this.r.setSize(w, h); this.cam.aspect = w / h; const x = w > 760 ? this.side : 0; this.shift = x; x ? this.cam.setViewOffset(w, h, w * x, 0, w, h) : this.cam.clearViewOffset(); this.cam.updateProjectionMatrix() }
  tick(t, d) {
    for (const j of [...this.jobs]) { j.t += d; if (j.t < 0) continue; const k = Math.min(1, j.t / j.d); j.f(k); if (k === 1) { this.jobs.splice(this.jobs.indexOf(j), 1); j.end?.() } }
    this.spin += (this.goal - this.spin) * Math.min(1, d * 7)
    if (this.star) this.goal += d * 0.42
    const near = Math.min(1, d * 1.6); this.zoom += ((this.star ? 0.6 : 1) - this.zoom) * near; this.aim.x += ((this.star ? this.star[0] : 0) - this.aim.x) * near; this.aim.z += ((this.star ? this.star[1] : 0) - this.aim.z) * near
    if (this.held) this.held.position.y += (0.42 + (this.calm ? 0 : Math.sin(t * 5) * 0.05) - this.held.position.y) * Math.min(1, d * 12)
    const drift = this.calm || this.onSquare ? 0 : Math.sin(t * 0.22) * 0.1, a = this.spin + drift, wide = Math.max(1, this.wide / this.cam.aspect), q = this.dist * wide * this.zoom
    this.cam.position.set(this.aim.x + Math.sin(a) * Math.cos(this.tilt) * q, Math.sin(this.tilt) * q + this.look, this.aim.z + Math.cos(a) * Math.cos(this.tilt) * q); this.cam.lookAt(this.aim)
    if (this.show && !this.calm) { this.next ??= t + 3; if (t > this.next) { this.next = t + 2.4 + Math.random() * 2; const l = [...this.men.values()], r = Math.random(); r < 0.5 ? this.swap() : r < 0.62 ? this.party() : this.jump(l[Math.floor(Math.random() * l.length)]) }
      for (const g of this.men.values()) if (!g.userData.busy) { const want = g.userData.ry + (this.eye || 0) * 0.55; g.rotation.y += (want - g.rotation.y) * Math.min(1, d * 6) } }
    if (!this.calm && !this.onSquare) { this.root.position.y = Math.sin(t * 0.9) * 0.09; for (const g of this.men.values()) if (g.userData.idle !== undefined && !g.userData.busy) { const w = Math.sin(t * 2.4 + g.userData.idle), s = g.userData.s ??= g.scale.x; g.scale.set(s * (1 - w * 0.018), s * (1 + w * 0.03), s * (1 - w * 0.018)); g.rotation.z = Math.sin(t * 1.1 + g.userData.idle) * 0.035 } }
    for (const m of this.marks) m.material.opacity = m.userData.top * (1 + (this.calm ? 0 : Math.sin(t * 4) * 0.2))
    this.r.render(this.s, this.cam)
  }
  end() { if (this.look3) removeEventListener('pointermove', this.look3); this.r.setAnimationLoop(null); this.ro.disconnect(); this.io.disconnect(); this.env.dispose(); this.s.traverse(o => { if (o.isMesh) { [].concat(o.material).forEach(m => { m.map?.dispose(); m.dispose() }) } }); this.r.dispose(); this.r.domElement.remove() }
}
