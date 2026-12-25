import { readFileSync, statSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { Script } from 'node:vm'

const root = resolve('public')
const checked = new Set()
function check(file) {
  if (checked.has(file)) return
  checked.add(file)
  const info = statSync(file)
  if (!info.isFile() || !info.size) throw new Error('Invalid asset ' + file)
  if (!/\.(html|css|js)$/.test(file)) return
  const source = readFileSync(file, 'utf8')
  if (file.endsWith('.js')) {
    new Script(source, { filename: file })
    return
  }
  for (const [, path] of source.matchAll(/(?:\b(?:src|href)=["']|url\(["']?)([^"')\s?#]+)/g)) {
    if (!/^(?:[a-z]+:|\/\/)/i.test(path)) {
      check(path.startsWith('/') ? resolve(root, '.' + path) : resolve(dirname(file), path))
    }
  }
}

for (const path of ['index.html', 'assets/quack.js', 'assets/quest/index.html']) {
  check(resolve(root, path))
}
console.log('Verified', checked.size, 'portfolio files')
