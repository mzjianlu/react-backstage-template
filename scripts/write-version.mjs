import { createHash } from 'node:crypto'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const hashFile = path.join(root, 'scripts', '.build-hash')

async function listFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) files.push(...await listFiles(full))
    else if (entry.isFile()) files.push(full)
  }
  return files
}

async function computeHash() {
  const hash = createHash('sha256')
  hash.update(await readFile(path.join(root, 'index.html')))
  hash.update(await readFile(path.join(root, 'package.json')))
  const files = (await listFiles(path.join(root, 'src'))).sort((a, b) => a.localeCompare(b))
  for (const file of files) {
    hash.update(path.relative(root, file).split(path.sep).join('/'))
    hash.update(await readFile(file))
  }
  return hash.digest('hex').slice(0, 16)
}

const command = process.argv[2]

if (command === 'prepare') {
  await writeFile(hashFile, `${await computeHash()}\n`)
} else if (command === 'emit') {
  const hash = (await readFile(hashFile, 'utf8')).trim()
  await writeFile(path.join(root, 'dist', 'version.json'), `${JSON.stringify({ hash })}\n`)
} else {
  console.error('usage: node scripts/write-version.mjs prepare|emit')
  process.exit(1)
}
