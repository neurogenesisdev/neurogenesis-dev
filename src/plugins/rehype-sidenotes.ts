import type { Root, Element, ElementContent, RootContent } from 'hast';
import type { Plugin } from 'unified';

/**
 * Rehype plugin that clones GFM footnote definitions as <aside data-sidenote>
 * elements, inserted as root-level block siblings after the paragraph (or other
 * block element) that contains each footnote reference.
 *
 * Produces dual-rendered footnotes:
 * - Bottom <section class="footnotes"> remains (narrow viewport + accessibility)
 * - <aside data-sidenote> clones appear inline (wide viewport, aria-hidden)
 *
 * ID namespacing: user-content-fn-{id} → user-content-sn-{id}
 * One sidenote per definition (not per reference).
 *
 * ADR-006: Footnote/sidenote display pattern.
 */

/** Recursively find footnote reference IDs inside a HAST subtree. */
function findFootnoteRefs(node: RootContent | ElementContent): string[] {
  const refs: string[] = [];
  if (node.type !== 'element') return refs;

  if (node.tagName === 'sup') {
    const link = node.children.find(
      (c): c is Element =>
        c.type === 'element' &&
        c.tagName === 'a' &&
        'dataFootnoteRef' in (c.properties ?? {})
    );
    if (link) {
      const href = String(link.properties?.href ?? '');
      const fnId = href.replace(/^#/, '');
      if (fnId) refs.push(fnId);
    }
  }

  if (node.children) {
    for (const child of node.children) {
      refs.push(...findFootnoteRefs(child));
    }
  }

  return refs;
}

/** Recursively remove back-reference links from cloned footnote content. */
function stripBackrefs(nodes: ElementContent[]): void {
  for (let i = nodes.length - 1; i >= 0; i--) {
    const node = nodes[i];
    if (
      node.type === 'element' &&
      Boolean(node.properties?.dataFootnoteBackref)
    ) {
      nodes.splice(i, 1);
      continue;
    }
    if (node.type === 'element' && node.children) {
      stripBackrefs(node.children);
    }
  }
}

/** Deep-clone an array of HAST nodes (safer than structuredClone for unist trees). */
function cloneNodes(nodes: ElementContent[]): ElementContent[] {
  return nodes.map((node): ElementContent => {
    if (node.type === 'text') {
      return { type: 'text', value: node.value };
    }
    if (node.type === 'element') {
      return {
        type: 'element',
        tagName: node.tagName,
        properties: node.properties
          ? Object.fromEntries(
              Object.entries(node.properties).map(([k, v]) => [
                k,
                Array.isArray(v) ? [...v] : v,
              ])
            )
          : {},
        children: cloneNodes(node.children),
      };
    }
    return { ...node } as ElementContent;
  });
}

interface FootnoteDefinition {
  children: ElementContent[];
  number: number;
}

const rehypeSidenotes: Plugin<[], Root> = () => {
  return (tree: Root) => {
    // Step 1: Find the footnotes section (produced by remark-gfm)
    // Note: remark-gfm sets dataFootnotes to an empty string, not true
    const footnotesIdx = tree.children.findIndex(
      (node): node is Element =>
        node.type === 'element' &&
        node.tagName === 'section' &&
        'dataFootnotes' in (node.properties ?? {})
    );
    if (footnotesIdx === -1) return; // AC-4: no footnotes → no changes

    const footnotesSection = tree.children[footnotesIdx] as Element;

    // Step 2: Build a map of footnote definitions (id → cloned content + number)
    const definitions = new Map<string, FootnoteDefinition>();
    const ol = footnotesSection.children.find(
      (c): c is Element => c.type === 'element' && c.tagName === 'ol'
    );
    if (!ol) return;

    let footnoteNumber = 0;
    for (const child of ol.children) {
      if (child.type !== 'element' || child.tagName !== 'li') continue;
      footnoteNumber++;
      const id = String(child.properties?.id ?? '');
      if (!id) continue;

      // Deep clone children and strip back-reference links (AC-3)
      const cloned: ElementContent[] = cloneNodes(child.children);
      stripBackrefs(cloned);

      definitions.set(id, { children: cloned, number: footnoteNumber });
    }

    // Step 3: Walk root-level children, find references, collect sidenote insertions
    const placed = new Set<string>();
    const insertions: Array<{ afterIndex: number; aside: Element }> = [];

    for (let i = 0; i < tree.children.length; i++) {
      if (i === footnotesIdx) continue; // Skip the footnotes section itself
      const child = tree.children[i];
      const refs = findFootnoteRefs(child);

      for (const fnId of refs) {
        if (placed.has(fnId)) continue; // One sidenote per definition
        const def = definitions.get(fnId);
        if (!def) continue;

        placed.add(fnId);

        // Create sidenote ID: user-content-fn-{id} → user-content-sn-{id} (AC-2)
        const snId = fnId.replace('user-content-fn-', 'user-content-sn-');

        const aside: Element = {
          type: 'element',
          tagName: 'aside',
          properties: {
            dataSidenote: true,
            id: snId,
            ariaHidden: true, // AC-6: prevent duplicate screen reader announcements
          },
          children: [
            {
              type: 'element',
              tagName: 'span',
              properties: { className: ['sidenote-marker'] },
              children: [{ type: 'text', value: String(def.number) }],
            },
            ...def.children,
          ],
        };

        insertions.push({ afterIndex: i, aside });
      }
    }

    // Step 4: Apply insertions in reverse order to preserve indices (AC-1)
    // Group by afterIndex to handle multiple sidenotes after the same block
    const groups = new Map<number, Element[]>();
    for (const { afterIndex, aside } of insertions) {
      const list = groups.get(afterIndex) ?? [];
      list.push(aside);
      groups.set(afterIndex, list);
    }

    const sortedIndices = [...groups.keys()].sort((a, b) => b - a);
    for (const idx of sortedIndices) {
      const asides = groups.get(idx);
      if (asides) {
        tree.children.splice(idx + 1, 0, ...asides);
      }
    }

    // AC-5: footnotes section is NOT removed — it stays in the DOM
  };
};

export default rehypeSidenotes;
