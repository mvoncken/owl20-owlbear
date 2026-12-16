// Build-time: put the newest CHANGELOG.md entries into index.html.
// index.html has a <!--LATEST_CHANGES--> placeholder; each build (and the dev
// server) replaces it with a <ul> of the last N "## version date" sections.
import { readFileSync } from 'node:fs'

const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const inline = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>')

// CHANGELOG.md is oldest-first: "## 1.54 2026-12-15" followed by "* change" lines.
export function latestChanges(markdown, count = 3) {
  const entries = []
  for (const line of markdown.split('\n')) {
    const head = line.match(/^##\s+(\S+)\s*(.*)$/)
    if (head) { entries.push({ version: head[1], date: head[2].trim(), items: [] }); continue }
    const item = line.match(/^\s*[*-]\s+(.*)$/)
    if (item && entries.length) entries.at(-1).items.push(item[1].trim())
  }
  const li = entries.slice(-count).reverse().map(e =>
    `      <li><strong>${esc(e.version)}</strong>${e.date ? ` (${esc(e.date)})` : ''}: ${e.items.map(inline).join(' ')}</li>`)
  return `<ul>\n${li.join('\n')}\n    </ul>`
}

export function latestChangesPlugin(file = 'CHANGELOG.md', count = 3) {
  return {
    name: 'latest-changes',
    transformIndexHtml(html) {
      if (!html.includes('<!--LATEST_CHANGES-->')) return html
      return html.replace('<!--LATEST_CHANGES-->', latestChanges(readFileSync(file, 'utf8'), count))
    },
  }
}
