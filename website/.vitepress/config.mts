import { defineConfig } from 'vitepress'

const base = process.env.GITHUB_PAGES ? '/KeepWise/' : '/'

export default defineConfig({
  base,
  title: '知衡 · KeepWise',
  description: '知盈亏 · 衡资产。本地优先的个人资产与财富管理原生应用',
  srcExclude: ['README.md'],
  ignoreDeadLinks: true,
  head: [
    ['link', { rel: 'icon', type: 'image/png', href: `${base}brand/appicon_keepwise.png` }],
    ['meta', { name: 'theme-color', content: '#0d9488' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:title', content: '知衡 · KeepWise — 本地优先的个人资产与财富管理原生应用' }],
    ['meta', { property: 'og:description', content: '净资产分析、投资收益对比、FIRE 进度、多源账单幂等导入、一键隐私脱敏与端到端加密 COS 同步。' }],
    ['meta', { property: 'og:image', content: 'https://gameknife.github.io/KeepWise/screenshots/keepwise-desktop-light.png' }],
  ],

  locales: {
    root: {
      label: '简体中文',
      lang: 'zh-CN',
      themeConfig: {
        nav: [
          { text: '首页', link: '/' },
          { text: '核心能力', link: '/#features' },
          { text: '界面体验', link: '/#showcase' },
          { text: '安全与规格', link: '/#specs' },
          { text: '快速开始', link: '/#quickstart' },
          {
            text: '文档手册',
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
          message: '本地优先个人财富管理 · 知系 Keep Suite 产品家族成员',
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
          { text: 'Home', link: '/en/' },
          { text: 'Features', link: '/en/#features' },
          { text: 'Showcase', link: '/en/#showcase' },
          { text: 'Privacy & Specs', link: '/en/#specs' },
          { text: 'Quick Start', link: '/en/#quickstart' },
          {
            text: 'Documentation',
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
          message: 'Local-First Personal Wealth Management · Part of the Keep Suite Family',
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
