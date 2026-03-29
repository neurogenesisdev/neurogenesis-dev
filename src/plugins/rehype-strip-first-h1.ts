import type { Root, Element } from 'hast';
import type { Plugin } from 'unified';

/**
 * Rehype plugin that strips the first <h1> from MDX content.
 * PostLayout already renders the post title as h1 — this prevents duplicates.
 * Only strips an h1 that is the first flow-content element child of the root.
 * ADR-005: MDX H1 suppression.
 */
const rehypeStripFirstH1: Plugin<[], Root> = () => {
  return (tree: Root) => {
    const firstElementIndex = tree.children.findIndex(
      (node): node is Element => node.type === 'element'
    );
    if (firstElementIndex === -1) return;

    const firstElement = tree.children[firstElementIndex] as Element;
    if (firstElement.tagName === 'h1') {
      tree.children.splice(firstElementIndex, 1);
    }
  };
};

export default rehypeStripFirstH1;
