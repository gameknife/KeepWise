import { defineConfig } from 'vitepress'

const base = process.env.GITHUB_PAGES ? '/KeepWise/' : '/'

export default defineConfig({
  base,
  title: '知衡 · KeepWise',
  description: '知盈亏，衡资产。一个只属于你自己的家庭财富账本。',
  srcExclude: ['README.md'],
  ignoreDeadLinks: true,
  head: [
    ['link', { rel: 'icon', type: 'image/png', href: `${base}brand/appicon_keepwise.png` }],
    ['meta', { name: 'theme-color', content: '#0d9488' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:title', content: '知衡 · KeepWise — 一个只属于你自己的家庭财富账本' }],
    ['meta', { property: 'og:description', content: '净资产、投资收益、日常收支和财务自由进度，放进同一个安静的应用里。数据只存在你自己的设备上。' }],
    ['meta', { property: 'og:image', content: 'https://gameknife.github.io/KeepWise/screenshots/keepwise-desktop-light.png' }],
  ],

  locales: {
    root: {
      label: '简体中文',
      lang: 'zh-CN',
      themeConfig: {
        nav: [
          { text: '功能', link: '/#features' },
          { text: '隐私', link: '/#privacy' },
          { text: '下载', link: '/#download' },
          {
            text: '文档',
            items: [
              { text: '文档总览', link: '/docs/' },
              { text: '安装与构建指南', link: '/docs/getting-started' },
              { text: '多源账单导入与规则', link: '/docs/import-and-rules' },
              { text: '便携账本与 COS 同步', link: '/docs/sync-and-privacy' },
              { text: '技术架构与回归保障', link: '/docs/architecture' }
            ]
          }
        ],
        sidebar: {
          '/docs/': [
            {
              text: '入门与使用',
              items: [
                { text: '文档总览', link: '/docs/' },
                { text: '安装与构建指南', link: '/docs/getting-started' },
                { text: '多源账单导入与规则', link: '/docs/import-and-rules' }
              ]
            },
            {
              text: '隐私与架构',
              items: [
                { text: '便携账本与 COS 同步', link: '/docs/sync-and-privacy' },
                { text: '技术架构与回归保障', link: '/docs/architecture' }
              ]
            }
          ]
        },
        footer: {
          message: '知衡 KeepWise · 知系 Keep Suite',
          copyright: 'Copyright © 2026 gameknife / KeepWise'
        }
      }
    },
    en: {
      label: 'English',
      lang: 'en-US',
      link: '/en/',
      themeConfig: {
        nav: [
          { text: 'Features', link: '/en/#features' },
          { text: 'Privacy', link: '/en/#privacy' },
          { text: 'Download', link: '/en/#download' },
          {
            text: 'Docs',
            items: [
              { text: 'Docs Overview', link: '/en/docs/' },
              { text: 'Installation & Build', link: '/en/docs/getting-started' },
              { text: 'Statement Import & Rules', link: '/en/docs/import-and-rules' },
              { text: 'Portable Ledger & COS Sync', link: '/en/docs/sync-and-privacy' },
              { text: 'Architecture & Regression', link: '/en/docs/architecture' }
            ]
          }
        ],
        sidebar: {
          '/en/docs/': [
            {
              text: 'Getting Started',
              items: [
                { text: 'Overview', link: '/en/docs/' },
                { text: 'Installation & Build', link: '/en/docs/getting-started' },
                { text: 'Statement Import & Rules', link: '/en/docs/import-and-rules' }
              ]
            },
            {
              text: 'Privacy & Architecture',
              items: [
                { text: 'Portable Ledger & COS Sync', link: '/en/docs/sync-and-privacy' },
                { text: 'Architecture & Regression', link: '/en/docs/architecture' }
              ]
            }
          ]
        },
        footer: {
          message: 'KeepWise · Part of the Keep Suite',
          copyright: 'Copyright © 2026 gameknife / KeepWise'
        }
      }
    }
  },

  themeConfig: {
    logo: {
      light: '/brand/icon_keepwise_light.png',
      dark: '/brand/icon_keepwise_dark.png',
      alt: 'KeepWise Logo'
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/gameknife/KeepWise' }
    ]
  }
})
