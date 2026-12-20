import { readdirSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs'
const root = '熊毅讲透资治通鉴txt'
const rows = []
for (const file of readdirSync(root).filter(x => x.endsWith('.md'))) {
  const text = readFileSync(root + '/' + file, 'utf8')
  const lines = text.split(/\r?\n/)
  const starts = lines.flatMap((line,i) => /^## \d+\./.test(line) ? [i] : [])
  const expected = Number(text.match(/共\s*(\d+)\s*集/)?.[1])
  if (expected !== starts.length) throw Error(file + ' 标题数量异常')
  starts.forEach((i,j) => {
    const end = starts[j+1] ?? lines.length
    const body = lines.slice(i+1,end).join('\n')
    rows.push({file, title:lines[i].slice(3).trim(), start:i+1, end,
      mentions:[...new Set(body.match(/公元前?\s*\d+\s*年/g) ?? [])]})
  })
}
mkdirSync('research',{recursive:true})
writeFileSync('research/index.json',JSON.stringify(rows,null,2))
console.log(rows.length, 'sections')
