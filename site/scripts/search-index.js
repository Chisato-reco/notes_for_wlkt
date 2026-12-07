/* global hexo */
'use strict';

hexo.extend.generator.register('search-index', function (locals) {
  const posts = locals.posts.sort('-date').map((post) => {
    const categories = post.categories.map((c) => c.name);
    const tags = post.tags.map((t) => t.name);
    const plain = (post.content || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 600);

    return {
      title: post.title,
      url: hexo.config.root + post.path.replace(/^\/+/, ''),
      date: post.date ? post.date.format('YYYY-MM-DD') : '',
      categories,
      tags,
      note_type: post.note_type || 'markdown',
      file_size: post.file_size || '',
      summary: post.summary || plain.slice(0, 120),
      content: plain,
    };
  });

  return {
    path: 'search.json',
    data: JSON.stringify(posts),
  };
});
