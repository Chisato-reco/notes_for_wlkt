'use strict';

// Convert the rendered quote so lists, equations and emphasis remain Markdown.
hexo.extend.filter.register('after_post_render', post => {
  post.content = post.content.replace(
    /<blockquote>\s*<p>\[!(note|tip|example|warning|info)\]([+-]?)[ \t]*(.*?)(<br\s*\/?>|<\/p>)([\s\S]*?)<\/blockquote>/gi,
    (match, type, fold, title, separator, rest) => {
      const label = title.trim() || type;
      const body = separator.startsWith('<br')
        ? '<p>' + rest : rest;
      if (fold) {
        return '<details class="note-callout"' + (fold === '+' ? ' open' : '') +
          '><summary>' + label + '</summary>' + body + '</details>';
      }
      return '<blockquote class="note-callout"><strong>' + label + '</strong>' + body + '</blockquote>';
    });
  return post;
});
