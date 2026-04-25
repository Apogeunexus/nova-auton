import React from 'react';

// Minimal markdown renderer: **bold**, *italic*, `code`, ```fenced code blocks```,
// numbered lists (1.), bulleted lists (-/*), headings (# to ###), and line breaks.
// Preserves safety by building React nodes instead of using dangerouslySetInnerHTML.

type Node = React.ReactNode;

function renderInline(text: string, keyPrefix: string): Node[] {
  const nodes: Node[] = [];
  // Tokens: **bold**, *italic*, `code`
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let i = 0;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(<React.Fragment key={`${keyPrefix}-t-${i}`}>{text.slice(lastIndex, match.index)}</React.Fragment>);
      i++;
    }
    const token = match[0];
    if (token.startsWith('**')) {
      nodes.push(<strong key={`${keyPrefix}-b-${i}`}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith('*')) {
      nodes.push(<em key={`${keyPrefix}-i-${i}`}>{token.slice(1, -1)}</em>);
    } else if (token.startsWith('`')) {
      nodes.push(
        <code
          key={`${keyPrefix}-c-${i}`}
          style={{
            background: 'rgba(0,0,0,.06)',
            padding: '1px 6px',
            borderRadius: 4,
            fontSize: '.9em',
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          }}
        >
          {token.slice(1, -1)}
        </code>,
      );
    }
    i++;
    lastIndex = match.index + token.length;
  }
  if (lastIndex < text.length) {
    nodes.push(<React.Fragment key={`${keyPrefix}-t-${i}`}>{text.slice(lastIndex)}</React.Fragment>);
  }
  return nodes;
}

export function renderMarkdown(content: string): Node {
  if (!content) return null;

  // Extract fenced code blocks first so they don't get parsed as other things.
  const codeBlocks: string[] = [];
  const withPlaceholders = content.replace(/```([\s\S]*?)```/g, (_m, code) => {
    codeBlocks.push(String(code));
    return `\u0000CODE${codeBlocks.length - 1}\u0000`;
  });

  const lines = withPlaceholders.split('\n');
  const elements: Node[] = [];
  let i = 0;
  let listBuffer: { ordered: boolean; items: string[] } | null = null;

  const flushList = () => {
    if (!listBuffer) return;
    const { ordered, items } = listBuffer;
    const ListTag = ordered ? 'ol' : 'ul';
    elements.push(
      <ListTag key={`list-${elements.length}`} style={{ paddingLeft: 20, margin: '6px 0' }}>
        {items.map((item, idx) => (
          <li key={idx} style={{ margin: '2px 0' }}>
            {renderInline(item, `li-${elements.length}-${idx}`)}
          </li>
        ))}
      </ListTag>,
    );
    listBuffer = null;
  };

  while (i < lines.length) {
    const line = lines[i];

    // Code placeholder
    const codeMatch = line.match(/^\u0000CODE(\d+)\u0000$/);
    if (codeMatch) {
      flushList();
      const idx = Number(codeMatch[1]);
      const code = codeBlocks[idx] ?? '';
      elements.push(
        <pre
          key={`pre-${i}`}
          style={{
            background: 'rgba(0,0,0,.06)',
            padding: '10px 12px',
            borderRadius: 8,
            overflowX: 'auto',
            fontSize: '.85em',
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            margin: '6px 0',
          }}
        >
          <code>{code.replace(/^\n/, '').replace(/\n$/, '')}</code>
        </pre>,
      );
      i++;
      continue;
    }

    // Heading
    const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      flushList();
      const level = headingMatch[1].length;
      const Tag = (`h${level + 2}` as unknown) as keyof JSX.IntrinsicElements; // h3..h5 to keep visual hierarchy
      elements.push(
        <Tag key={`h-${i}`} style={{ margin: '8px 0 4px', fontWeight: 700, fontSize: level === 1 ? '1.05em' : '1em' }}>
          {renderInline(headingMatch[2], `h-${i}`)}
        </Tag>,
      );
      i++;
      continue;
    }

    // Ordered list
    const olMatch = line.match(/^\s*(\d+)\.\s+(.+)$/);
    if (olMatch) {
      if (!listBuffer || !listBuffer.ordered) {
        flushList();
        listBuffer = { ordered: true, items: [] };
      }
      listBuffer.items.push(olMatch[2]);
      i++;
      continue;
    }

    // Unordered list
    const ulMatch = line.match(/^\s*[-*]\s+(.+)$/);
    if (ulMatch) {
      if (!listBuffer || listBuffer.ordered) {
        flushList();
        listBuffer = { ordered: false, items: [] };
      }
      listBuffer.items.push(ulMatch[1]);
      i++;
      continue;
    }

    // Blank line — flush list, keep as spacer
    if (line.trim() === '') {
      flushList();
      elements.push(<div key={`sp-${i}`} style={{ height: 6 }} />);
      i++;
      continue;
    }

    // Plain paragraph line
    flushList();
    elements.push(
      <div key={`p-${i}`} style={{ margin: '2px 0', lineHeight: 1.55 }}>
        {renderInline(line, `p-${i}`)}
      </div>,
    );
    i++;
  }

  flushList();
  return <>{elements}</>;
}
