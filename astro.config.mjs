// @ts-check
import { readThemeTokens } from './scripts/read-theme-tokens.mjs';
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// Shikiはビルド時にCSS変数を解決できないため、CSSトークンの具体値を読む。
/** @param {'light' | 'dark'} theme */
const codeColors = (theme) => {
  const { color } = readThemeTokens(theme);
  return Object.fromEntries(['bg', 'text', 'comment', 'keyword', 'function', 'type', 'string', 'meta']
    .map(name => [name, color(`code-${name}`)]));
};

/**
 * デザインシステムの --code-* をそのまま写した TextMate テーマ
 * @param {string} name
 * @param {'light' | 'dark'} type
 * @param {Record<string, string>} c
 */
const codeTheme = (name, type, c) => ({
  name,
  type,
  colors: {
    'editor.background': c.bg,
    'editor.foreground': c.text,
  },
  settings: [
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: c.comment } },
    {
      scope: ['keyword', 'storage', 'storage.type', 'keyword.operator', 'keyword.control', 'variable.language'],
      settings: { foreground: c.keyword },
    },
    { scope: ['entity.name.function', 'support.function', 'meta.function-call'], settings: { foreground: c.function } },
    { scope: ['entity.name.type', 'entity.name.class', 'support.type', 'support.class'], settings: { foreground: c.type } },
    { scope: ['string', 'string.quoted', 'string.template', 'constant.other.symbol'], settings: { foreground: c.string } },
    { scope: ['punctuation', 'meta.brace', 'meta.delimiter'], settings: { foreground: c.meta } },
    { scope: ['constant.numeric', 'constant.language'], settings: { foreground: c.type } },
  ],
});

// https://astro.build/config
export default defineConfig({
  site: 'https://noa4021j.github.io',
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()]
  },
  markdown: {
    // コードブロックはライト/ダークで切り替える。
    // defaultColor: false により Shiki が両方の色を CSS 変数
    // （--shiki-light / --shiki-dark）で出力し、切替は global.css が担う。
    shikiConfig: {
      themes: {
        light: codeTheme('omi-light', 'light', codeColors('light')),
        dark: codeTheme('omi-dark', 'dark', codeColors('dark')),
      },
      defaultColor: false,
      transformers: [{
        name: 'omi-code-block',
        root(root) {
          const pre = root.children.find(node => node.type === 'element' && node.tagName === 'pre');
          if (!pre || pre.type !== 'element') return;
          const language = String(pre.properties.dataLanguage ?? '');
          pre.properties.slot = 'source';
          pre.properties.tabIndex = 0;
          root.children = [{
            type: 'element',
            tagName: 'omi-code-block',
            properties: { className: ['not-prose'], ...(language && !['plaintext', 'text'].includes(language) ? { language } : {}) },
            children: [pre],
          }];
        },
      }],
    }
  }
});
