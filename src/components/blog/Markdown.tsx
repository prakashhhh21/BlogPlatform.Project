import { useMemo } from 'react'

/**
 * Renders a small, safe subset of markdown to React elements.
 * Deliberately avoids dangerouslySetInnerHTML entirely: every token is
 * rendered as a React node, so no HTML injection / XSS is possible even
 * if the content came from another author.
 */

type Block =
  | { kind: 'heading'; level: 2 | 3; text: string }
  | { kind: 'paragraph'; text: string }
  | { kind: 'list'; items: string[] }
  | { kind: 'quote'; text: string }
  | { kind: 'code'; text: string }

function parseBlocks(markdown: string): Block[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n')
  const blocks: Block[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]

    if (line.trim() === '') {
      i += 1
      continue
    }

    if (line.startsWith('```')) {
      const buffer: string[] = []
      i += 1
      while (i < lines.length && !lines[i].startsWith('```')) {
        buffer.push(lines[i])
        i += 1
      }
      i += 1 // skip closing fence
      blocks.push({ kind: 'code', text: buffer.join('\n') })
      continue
    }

    if (line.startsWith('### ')) {
      blocks.push({ kind: 'heading', level: 3, text: line.slice(4) })
      i += 1
      continue
    }

    if (line.startsWith('## ')) {
      blocks.push({ kind: 'heading', level: 2, text: line.slice(3) })
      i += 1
      continue
    }

    if (line.startsWith('> ')) {
      blocks.push({ kind: 'quote', text: line.slice(2) })
      i += 1
      continue
    }

    if (/^[-*] /.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^[-*] /.test(lines[i])) {
        items.push(lines[i].slice(2))
        i += 1
      }
      blocks.push({ kind: 'list', items })
      continue
    }

    const paragraphLines: string[] = []
    while (i < lines.length && lines[i].trim() !== '' && !/^(#|>|[-*] |```)/.test(lines[i])) {
      paragraphLines.push(lines[i])
      i += 1
    }
    blocks.push({ kind: 'paragraph', text: paragraphLines.join(' ') })
  }

  return blocks
}

function renderInline(text: string) {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g).filter(Boolean)
  return tokens.map((token, idx) => {
    if (/^\*\*[^*]+\*\*$/.test(token))
      return <strong key={idx}>{token.slice(2, -2)}</strong>
    if (/^\*[^*]+\*$/.test(token))
      return <em key={idx}>{token.slice(1, -1)}</em>
    if (/^`[^`]+`$/.test(token))
      return (
        <code key={idx} className="rounded bg-stone-100 px-1.5 py-0.5 font-mono text-[0.85em] text-emerald-700">
          {token.slice(1, -1)}
        </code>
      )
    return <span key={idx}>{token}</span>
  })
}

export function Markdown({ content }: { content: string }) {
  const blocks = useMemo(() => parseBlocks(content), [content])

  return (
    <div className="space-y-4 text-[15px] leading-relaxed text-stone-700">
      {blocks.map((block, idx) => {
        switch (block.kind) {
          case 'heading':
            return block.level === 2 ? (
              <h2 key={idx} className="pt-2 text-2xl font-bold text-stone-900">
                {renderInline(block.text)}
              </h2>
            ) : (
              <h3 key={idx} className="pt-2 text-xl font-semibold text-stone-900">
                {renderInline(block.text)}
              </h3>
            )
          case 'paragraph':
            return <p key={idx}>{renderInline(block.text)}</p>
          case 'list':
            return (
              <ul key={idx} className="list-disc space-y-1 pl-6">
                {block.items.map((item, j) => (
                  <li key={j}>{renderInline(item)}</li>
                ))}
              </ul>
            )
          case 'quote':
            return (
              <blockquote key={idx} className="border-l-4 border-emerald-300 bg-emerald-50/60 px-4 py-2 italic text-stone-600">
                {renderInline(block.text)}
              </blockquote>
            )
          case 'code':
            return (
              <pre key={idx} className="overflow-x-auto rounded-lg bg-stone-900 p-4 text-sm leading-relaxed text-stone-100">
                <code>{block.text}</code>
              </pre>
            )
        }
      })}
    </div>
  )
}
