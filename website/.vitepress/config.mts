import { fileURLToPath } from 'node:url'
import { defineSuiteSite } from '@keep-suite/site/config'

export default await defineSuiteSite({
  app: 'keepwise',
  root: fileURLToPath(new URL('..', import.meta.url)),
  title: { zh: '知衡 KeepWise：看清家底、收益与自由度的家庭财富手记', en: 'KeepWise: a private household wealth journal for Windows and macOS' },
  description: {
    zh: '净资产、投资收益、消费与 FIRE 进度，收进一个本地桌面应用。支持招行信用卡 PDF 与邮件、银行流水、有知有行导入，数据只在你的电脑上。',
    en: 'Net worth, investment returns, spending and FIRE progress in one local desktop app. Statements go in, clear answers come out, and the ledger stays on your computer.',
  },
  docs: {
    zh: [
      ['安装与更新', 'getting-started'],
      ['导入账单与规则', 'import-and-rules'],
      ['同步与隐私', 'sync-and-privacy'],
      ['技术架构', 'architecture'],
    ],
    en: [
      ['Install and update', 'getting-started'],
      ['Imports and rules', 'import-and-rules'],
      ['Sync and privacy', 'sync-and-privacy'],
      ['Architecture', 'architecture'],
    ],
  },
})
