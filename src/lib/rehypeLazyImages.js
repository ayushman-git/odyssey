// Articles embed images as raw JSX <img> tags, which the MDX components map
// can't touch. Mark them lazy so below-the-fold images don't compete with the
// cover image during load.
const LAZY_ATTRIBUTES = { loading: "lazy", decoding: "async" };

function addLazyAttributes(node) {
  if (node.type === "element" && node.tagName === "img") {
    node.properties = { ...LAZY_ATTRIBUTES, ...node.properties };
  }

  if (
    (node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement") &&
    node.name === "img"
  ) {
    for (const [name, value] of Object.entries(LAZY_ATTRIBUTES)) {
      if (!node.attributes.some((attribute) => attribute.name === name)) {
        node.attributes.push({ type: "mdxJsxAttribute", name, value });
      }
    }
  }

  node.children?.forEach(addLazyAttributes);
}

export default function rehypeLazyImages() {
  return addLazyAttributes;
}
