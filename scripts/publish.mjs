// מעלה את תיקיית dist ל-Firebase Hosting בעזרת הרשאת הכניסה של Google Cloud Shell
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { createHash } from 'node:crypto'
const SITE = process.env.GOOGLE_PROJECT || 'ches-academy', API = (process.env.HOSTING_URL || 'https://firebasehosting.googleapis.com') + '/v1beta1/'
const auth = { Authorization: 'Bearer ' + process.env.GOOGLE_TOKEN, 'X-Goog-User-Project': SITE }
const call = async (method, url, body, type = 'application/json') => {
  const r = await fetch(url, { method, headers: { ...auth, 'Content-Type': type }, body }), t = await r.text()
  if (!r.ok) throw new Error(`${r.status} ${t.slice(0, 400)}`)
  return t ? JSON.parse(t) : {}
}
const dist = new URL('../dist/', import.meta.url)
if (!existsSync(new URL('index.html', dist))) throw new Error('dist/index.html is missing')
const h = JSON.parse(readFileSync(new URL('../firebase.json', import.meta.url), 'utf8')).hosting
const files = {}, data = new Map()
for (const f of readdirSync(dist, { recursive: true, withFileTypes: true })) if (f.isFile() && !f.name.startsWith('.')) {
  const full = (f.parentPath || f.path).replace(/\/?$/, '/') + f.name, gz = gzipSync(readFileSync(full), { level: 9 }), hash = createHash('sha256').update(gz).digest('hex')
  files['/' + full.slice(full.lastIndexOf('/dist/') + 6)] = hash; data.set(hash, gz)
}
const config = { rewrites: h.rewrites.map(r => ({ glob: r.source, path: r.destination })), headers: h.headers.map(x => ({ glob: x.source, headers: Object.fromEntries(x.headers.map(k => [k.key, k.value])) })) }
const { name } = await call('POST', `${API}sites/${SITE}/versions`, JSON.stringify({ config }))
const { uploadRequiredHashes: need = [], uploadUrl } = await call('POST', `${API}${name}:populateFiles`, JSON.stringify({ files }))
for (const hash of need) await call('POST', `${uploadUrl}/${hash}`, data.get(hash), 'application/octet-stream')
await call('PATCH', `${API}${name}?updateMask=status`, JSON.stringify({ status: 'FINALIZED' }))
await call('POST', `${API}sites/${SITE}/releases?versionName=${name}`, '{}')
console.log(`${Object.keys(files).length} files online`)
