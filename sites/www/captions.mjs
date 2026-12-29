// A picture's title, ![description](picture.webp "Title"), becomes a caption below it.
export const captions = {
  name: 'captions',
  element: {
    filter: ['p'],
    visit(paragraph, context) {
      const [picture, ...rest] = paragraph.children;
      if (rest.length || picture?.tagName !== 'img' || !picture.properties.title) return;
      const { title, ...properties } = picture.properties;
      context.replaceNode(paragraph, {
        type: 'element',
        tagName: 'figure',
        properties: {},
        children: [
          { type: 'element', tagName: 'img', properties, children: [] },
          { type: 'element', tagName: 'figcaption', properties: {}, children: [{ type: 'text', value: title }] },
        ],
      });
    },
  },
};
