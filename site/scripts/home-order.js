hexo.extend.generator.register('home-order', locals => ({
  path: 'order/index.html',
  layout: 'order',
  data: {
    title: '首页文章排序',
    entries: locals.posts.sort('-date').toArray()
      .filter(post => post.rel_path)
      .sort((a, b) => b.sticky - a.sticky)
      .map(post => post.rel_path)
  }
}));
