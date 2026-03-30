import type { Root, Code } from 'mdast';
import type { Plugin } from 'unified';
import { visit } from 'unist-util-visit';

/**
 * Remark plugin that converts ```mermaid code fences into
 * <pre class="mermaid"> HTML blocks, bypassing Shiki syntax highlighting.
 *
 * Mermaid.js expects its diagram definitions inside <pre class="mermaid">
 * elements. By converting at the remark (MDAST) stage, the code fence
 * never reaches Shiki's rehype transform.
 *
 * Phase 8b — AC-3: Shiki does NOT syntax-highlight mermaid blocks.
 */
const remarkMermaid: Plugin<[], Root> = () => {
  return (tree: Root) => {
    visit(tree, 'code', (node: Code, index, parent) => {
      if (node.lang !== 'mermaid') return;

      // Escape HTML entities to prevent fence-breakout XSS (e.g., </pre><script>)
      // This runs BEFORE the browser sees the HTML. Mermaid's securityLevel: 'strict'
      // handles the rendered SVG separately. Mermaid DSL doesn't use <> except in
      // node labels where HTML entities are accepted.
      const escaped = node.value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

      // Replace the code node with a raw HTML node.
      // parent and index are always defined when visiting a 'code' node
      // that has a parent (i.e. is not the root). Guard defensively.
      if (parent === null || parent === undefined || index === null || index === undefined) return;

      parent.children.splice(index, 1, {
        type: 'html',
        value: `<pre class="mermaid">\n${escaped}\n</pre>`,
      });
    });
  };
};

export default remarkMermaid;
