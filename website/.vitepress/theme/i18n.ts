export interface I18nContent {
  meta: {
    appId: 'keeppace' | 'keepwise' | 'keepdesk'
    repoUrl: string
    releasesUrl: string
    license: string
  }
  hero: {
    badge: string
    title1: string
    title2: string
    subtitle: string
    quickstart: string
    github: string
    docs: string
    scrollHint: string
    platformTags: string[]
    scenes: Array<{
      name: string
      title: string
      desc: string
      image: string
      frame: 'desktop' | 'mobile'
      hud: string[]
      highlights?: string[]
    }>
  }
  features: {
    badge: string
    title: string
    desc: string
    items: Array<{
      icon: string
      title: string
      summary: string
      glowColor: string
      points: string[]
    }>
  }
  showcase: {
    badge: string
    title: string
    desc: string
    paletteNote: string
    categories: Array<{ id: string; name: string }>
    cards: Array<{
      id: string
      name: string
      category: string
      categoryName: string
      subtitle: string
      desc: string
      tags: string[]
      meta: string
    }>
  }
  specs: {
    badge: string
    title: string
    desc: string
    metrics: Array<{
      val: string
      unit: string
      label: string
      sub: string
    }>
    tableTitle: string
    tableEnv: string
    tableHeaders: string[]
    rows: Array<{
      item: string
      value: string
      detail: string
      highlight?: boolean
    }>
    footerLabel: string
    footerCode: string
  }
  quickstart: {
    badge: string
    title: string
    desc: string
    copied: string
    copyBtn: string
    platforms: Array<{
      id: string
      name: string
      icon: string
      html: string
      raw: string
    }>
    footerTip: string
  }
  ecosystem: {
    badge: string
    title: string
    desc: string
    groups: Array<{
      category: string
      items: Array<{ name: string; role: string }>
    }>
    familyTitle: string
    familyDesc: string
    currentLabel: string
    visitSite: string
    visitRepo: string
    licenseTitle: string
    licenseDesc: string
    starBtn: string
  }
}

export const zhCN: I18nContent = {
  meta: {
    appId: 'keepwise',
    repoUrl: 'https://github.com/gameknife/KeepWise',
    releasesUrl: 'https://github.com/gameknife/KeepWise/releases',
    license: 'Open Source'
  },
  hero: {
    badge: '知系 · KEEP SUITE · 知盈亏 · 衡资产',
    title1: '私行级克制的个人财富账本。',
    title2: 'Rust 原生核算与零知识加密同步',
    subtitle:
      '知衡 KeepWise 将净资产结构、投资收益率、FIRE 进度、多源账单幂等导入与一键隐私脱敏凝聚于单文件本地 SQLite，并支持桌面与 Android 端到端加密双向同步。',
    quickstart: '快速上手',
    github: 'GitHub 仓库',
    docs: '文档手册 →',
    scrollHint: '向下滚动探索更多',
    platformTags: ['Windows / macOS / Linux', 'Android 移动端', '翡翠私行 · 4 套色板', 'Rust 原生引擎'],
    scenes: [
      {
        name: '桌面端财富总览',
        title: 'KeepWise.exe · 玉瓷浅色 · 翡翠私行',
        desc: '净资产桑基图、资产配置比例、可投资产与负债率一屏洞察，支持一键金额隐私遮罩',
        image: '/screenshots/keepwise-desktop-light.png',
        frame: 'desktop',
        hud: ['Tauri 2 + Rust', 'SQLite 账本', 'kwsync2_ 加密同步']
      },
      {
        name: 'Android 移动工作台',
        title: 'KeepWise Android · 快速录入与云同步',
        desc: '共享 MobileHeader 与卡片化移动工作台，随时录入投资快照与资产估值并一键同步',
        image: '/screenshots/keepwise-mobile-light.png',
        frame: 'mobile',
        hud: ['Android 原生', '快速记一笔', 'COS 双向合并'],
        highlights: [
          '顶部直达「更新收益」与「更新资产」，零层级快速录入',
          '财富总览、投资收益、FIRE 进度、收支分析与快照导出全覆盖',
          '一键隐私遮罩保护公共场合屏幕金额信息',
          'Argon2id + XChaCha20-Poly1305 密文同步，支持双端冲突自动合并'
        ]
      }
    ]
  },
  features: {
    badge: 'CORE CAPABILITIES',
    title: '为什么选择 知衡 KeepWise？',
    desc: '不把个人财务数据托管给任何第三方 SaaS。所有账本解析、收益计算与加密全部在本机 Rust 层完成，经由基线回归测试严格锁定。',
    items: [
      {
        icon: 'chart',
        title: '财富总览与 Rust 原生分析引擎',
        summary: '核心分析口径由 Rust 原生计算并经差分基线回归锁定，兼顾毫秒响应与高精度核算。',
        glowColor: 'rgba(13, 148, 136, 0.14)',
        points: [
          '净资产曲线、桑基资产配置流向、可投资产占比与资产负债率一屏总览',
          '投资收益分析支持标的与基准对比，清晰呈现年化收益率与区间净增长',
          'FIRE 自由度进度测算，联动年度收入、年度消费与储蓄率指标',
          '内置 Markdown 资产分析快照导出，便于定期复盘或交由 AI 辅助审阅'
        ]
      },
      {
        icon: 'file',
        title: '多源账单幂等导入与手工录入',
        summary: '内置 Rust 原生解析器，告别繁琐的外部脚本转换，重复导入自动去重不串账。',
        glowColor: 'rgba(14, 165, 233, 0.14)',
        points: [
          '原生支持有知有行 CSV / XLSX 投资与资产数据幂等导入',
          '原生解析招商银行信用卡 EML 账单邮件与招商银行流水 PDF',
          '支持随时手工录入资产估值、投资快照与日常现金流记录',
          '规则 CSV 内置持久化于 SQLite 并支持随时导出备份与迁移'
        ]
      },
      {
        icon: 'sliders',
        title: '规则中心、账户目录与隐私脱敏',
        summary: '通过精细化映射规则持续提升消费分类准确度，并在展示或外接大屏时一键隐藏金额。',
        glowColor: 'rgba(13, 148, 136, 0.12)',
        points: [
          '商户映射、消费分类规则、银行互转白名单与分析排除规则统一管理',
          '智能商户分类建议辅助快速清洗高频账单条目，减少手工标注成本',
          '账户目录与账户备注管理，完整追踪现金、投资、不动产与负债账户',
          '全局一键金额隐私遮罩，搭配 34px 留空悬浮标题栏与可折叠安静侧栏'
        ]
      },
      {
        icon: 'shield',
        title: '便携账本与 COS 端到端加密同步',
        summary: '支持便携单目录与系统标准目录双模式，多端同步经由 keep-sync-cos 零知识加密。',
        glowColor: 'rgba(15, 118, 110, 0.14)',
        points: [
          'Argon2id（按 keepwise-sync-key::{workspace_id} 派生）+ XChaCha20-Poly1305 + BLAKE3',
          '独立 keepwise-sync 通道与 kwsync2_ 分享码（向下兼容 kwsync1_），隔离其他知系应用',
          '双端同时修改时自动备份冲突库并执行 SQLite 合并，不丢任何一笔记录',
          '进程内内存同步锁支持异常退出重启后自动自愈，开启严格 CSP 安全边界'
        ]
      }
    ]
  },
  showcase: {
    badge: 'VIEWS & MODULES',
    title: '从日常记账到长期资产配置，一览无余',
    desc: '桌面端与 Android 移动端共享 @keep-suite/tokens 视觉体系，提供玉瓷浅色 / 曜石深色与 4 套主题色板。',
    paletteNote: '默认翡翠私行（Emerald），应用内可自由切换极光蓝调、翡翠私行、森系苔绿与晨曦暖金',
    categories: [
      { id: 'all', name: '全部模块' },
      { id: 'wealth', name: '资产与投资' },
      { id: 'cashflow', name: '收支与 FIRE' },
      { id: 'data', name: '导入与治理' }
    ],
    cards: [
      {
        id: 'overview',
        name: '财富总览与桑基图',
        category: 'wealth',
        categoryName: '资产与投资',
        subtitle: 'Net Worth & Sankey',
        desc: '展示净资产总值、总资产、可投资产与总负债，通过桑基流向直观呈现现金、不动产、投资与负债构成。',
        tags: ['净资产曲线', '桑基图', '资产负债率', '多时间窗口'],
        meta: 'Rust 原生核算'
      },
      {
        id: 'investment',
        name: '投资收益与基准对比',
        category: 'wealth',
        categoryName: '资产与投资',
        subtitle: 'Return & Benchmark',
        desc: '追踪投资组合年化收益率、区间净增长与资金曲线，支持按标的与市场基准进行多周期回报对比。',
        tags: ['年化收益率', '区间净增长', '基准对比', '投资快照'],
        meta: '基线回归锁定'
      },
      {
        id: 'fire',
        name: 'FIRE 进度与预算规划',
        category: 'cashflow',
        categoryName: '收支与 FIRE',
        subtitle: 'Financial Independence',
        desc: '结合可投资产规模与年度支出基线动态测算财务自由度进度，让长期复利与预算目标清晰可量化。',
        tags: ['自由度进度', '可投金额', '年度预算', '长期复盘'],
        meta: '桌面端 + Android'
      },
      {
        id: 'cashflow',
        name: '消费与收入分析',
        category: 'cashflow',
        categoryName: '收支与 FIRE',
        subtitle: 'Consumption & Salary',
        desc: '自动剔除银行互转与排除项，按分类与时间维度透视年度消费结构、薪资收入趋势与储蓄结余。',
        tags: ['消费分类', '收入趋势', '互转去噪', '隐私遮罩'],
        meta: '零 SaaS 上传'
      },
      {
        id: 'import',
        name: '多源账单导入与规则中心',
        category: 'data',
        categoryName: '导入与治理',
        subtitle: 'CSV / XLSX / EML / PDF',
        desc: '内置 Rust 解析器幂等导入有知有行、招行信用卡 EML 与招行流水 PDF，配合商户映射与分类建议快速治理账本。',
        tags: ['有知有行', '招行 EML', '招行 PDF', '规则 CSV'],
        meta: '幂等防重入库'
      },
      {
        id: 'export',
        name: 'Markdown 快照与移动同步',
        category: 'data',
        categoryName: '导入与治理',
        subtitle: 'AI Snapshot & COS Sync',
        desc: '一键导出结构化 Markdown 资产快照用于复盘或 AI 分析，并通过端到端加密 COS 通道在桌面与 Android 间同步。',
        tags: ['Markdown 导出', 'Android 录入', 'kwsync2_', '冲突自愈'],
        meta: 'keepwise-sync'
      }
    ]
  },
  specs: {
    badge: 'LOCAL-FIRST & SECURITY',
    title: '严格的安全边界与可验证工程质量',
    desc: '所有账本计算与加解密全部在本机 Rust 层执行，开启严格 CSP，并配备完整边界检查、Rust 回归与核心差分测试脚本。',
    metrics: [
      { val: '100%', unit: 'Local', label: '本机 SQLite 账本', sub: 'keepwise.db 便携与标准双模式' },
      { val: 'XChaCha20', unit: '+ Argon2id', label: '零知识 COS 同步', sub: 'BLAKE3 校验，COS 仅存密文' },
      { val: '4', unit: 'Formats', label: '原生多源解析器', sub: 'CSV / XLSX / 招行 EML / PDF' },
      { val: 'Rust', unit: 'Core', label: '基线回归锁定', sub: '前端边界 + 差分核心 + 发布校验' }
    ],
    tableTitle: '知衡 · KeepWise 产品规格与存储模式清单',
    tableEnv: 'Tauri 2 · React 19 · TypeScript 5.8 · Rust · SQLite',
    tableHeaders: ['项目', '规格 / 路径', '说明'],
    rows: [
      { item: '产品标识', value: 'com.gameknife.keepwise', detail: '知衡 · KeepWise，隶属知系 Keep Suite', highlight: true },
      { item: '默认视觉主题', value: '翡翠私行 (emerald)', detail: '支持 玉瓷浅色 / 曜石深色 × 4 套共享色板切换' },
      { item: '目标平台', value: 'Win / macOS / Linux + Android', detail: '桌面便携/标准原生 App + Android 移动工作台' },
      { item: '便携模式路径', value: 'keepwise.db · .keepwise-sync/', detail: '同目录存在 keepwise.db / keepwise.portable 或 KEEPWISE_PORTABLE=1 时启用', highlight: true },
      { item: '标准目录路径', value: 'app_local_data_dir/ledger/', detail: '账本存放在 ledger/keepwise.db，同步配置位于 app_config_dir/sync/' },
      { item: 'COS 同步通道', value: 'keepwise-sync/{ws}', detail: '分享码前缀 kwsync2_（兼容 kwsync1_）· 快照 .kwsnap · 冲突自动备份合并', highlight: true },
      { item: '安全与隐私', value: 'Strict CSP + Privacy Mask', detail: '本地 Rust 计算与加解密、界面一键金额脱敏、异常重启锁自愈' }
    ],
    footerLabel: '核心回归与发布校验：',
    footerCode: 'npm run test:boundaries && npm run test:rust:regression && npm run desktop:release:check'
  },
  quickstart: {
    badge: 'QUICK START',
    title: '便携即用或源码构建，全链路可控',
    desc: '支持单文件便携版 KeepWise.exe 开箱使用，也可结合同级 keep-suite-kit 运行桌面开发、全套回归校验与 Android 构建。',
    copied: '已复制命令',
    copyBtn: '复制命令',
    platforms: [
      {
        id: 'portable',
        name: '便携使用 (Windows)',
        icon: '⚡',
        html: `<span class="c-comment"># 1. 将 KeepWise.exe 放入任意目录，创建便携标记文件（或保留同目录 keepwise.db）</span>
<span class="c-cmd">New-Item</span> -ItemType File -Name keepwise.portable

<span class="c-comment"># 2. 双击启动 KeepWise.exe（同目录自动维护 keepwise.db 与 .keepwise-sync/）</span>
<span class="c-cmd">.\\KeepWise.exe</span>`,
        raw: `New-Item -ItemType File -Name keepwise.portable\n.\\KeepWise.exe`
      },
      {
        id: 'dev',
        name: '本地开发与回归',
        icon: '🛠️',
        html: `<span class="c-comment"># 1. 同级目录检出共享套件 keep-suite-kit 并构建</span>
<span class="c-cmd">git clone</span> https://github.com/gameknife/keep-suite-kit.git ../keep-suite-kit
<span class="c-cmd">cd</span> ../keep-suite-kit && npm install && npm run build

<span class="c-comment"># 2. 进入 KeepWise 应用目录安装依赖并启动开发模式</span>
<span class="c-cmd">cd</span> ../KeepWise/apps/keepwise-tauri && npm install
<span class="c-cmd">npm run tauri:dev</span>

<span class="c-comment"># 3. 运行前端单测与 Rust 单元测试</span>
<span class="c-cmd">npm run test:frontend</span> && <span class="c-cmd">npm run test:rust</span>`,
        raw: `git clone https://github.com/gameknife/keep-suite-kit.git ../keep-suite-kit\ncd ../keep-suite-kit && npm install && npm run build\ncd ../KeepWise/apps/keepwise-tauri && npm install\nnpm run tauri:dev`
      },
      {
        id: 'build',
        name: 'Windows 单文件构建',
        icon: '📦',
        html: `<span class="c-comment"># 构建 Windows 单文件便携版 KeepWise.exe（开启 tauri/custom-protocol）</span>
<span class="c-cmd">cd</span> apps/keepwise-tauri
<span class="c-cmd">.\\scripts\\build_keepwise_portable.ps1</span>

<span class="c-comment"># 输出产物路径：apps/keepwise-tauri/dist-portable/KeepWise.exe</span>`,
        raw: `cd apps/keepwise-tauri\n.\\scripts\\build_keepwise_portable.ps1`
      },
      {
        id: 'android',
        name: 'Android 构建',
        icon: '📱',
        html: `<span class="c-comment"># 前置要求：JDK 17 · Android SDK/NDK · adb · Rust target aarch64-linux-android</span>
<span class="c-cmd">cd</span> apps/keepwise-tauri
<span class="c-cmd">npx tauri android init</span>

<span class="c-comment"># 同步知系固化应用图标并打包</span>
<span class="c-cmd">python</span> ../../../keep-suite-kit/scripts/sync-app-icons.py
<span class="c-cmd">npx tauri android build</span>`,
        raw: `cd apps/keepwise-tauri\nnpx tauri android init\npython ../../../keep-suite-kit/scripts/sync-app-icons.py\nnpx tauri android build`
      }
    ],
    footerTip: '需要了解有知有行、招行 EML/PDF 账单导入格式或完整回归清单？请查阅文档手册对应章节。'
  },
  ecosystem: {
    badge: 'TECH STACK & KEEP SUITE',
    title: 'Rust 财务核心 · 知系产品家族',
    desc: '采用 Tauri 2 + Rust + SQLite 构建原生账本引擎，与知序 KeepDesk、知律 KeepPace 共享 keep-suite-kit 视觉与加密同步能力。',
    groups: [
      {
        category: '原生壳层与财务内核',
        items: [
          { name: 'Tauri 2', role: '桌面 + Android 安全容器与严格 CSP 沙箱' },
          { name: 'Rust Stable', role: '财富核算引擎、多源解析器与加密核心' },
          { name: 'SQLite (keepwise.db)', role: '本地账本与规则 CSV 持久化存储' },
          { name: 'keep-tauri-core', role: '便携/标准路径解析与悬浮标题栏' }
        ]
      },
      {
        category: '前端界面与可视化',
        items: [
          { name: 'React 19 + TS 5.8', role: '模块化财富总览与移动工作台' },
          { name: 'Vite 7', role: '极速构建与单文件内嵌资源打包' },
          { name: '@keep-suite/tokens', role: '玉瓷浅色 / 曜石深色 × 4 套共享色板' },
          { name: 'Markdown Snapshot', role: '结构化资产复盘与 AI 分析快照导出' }
        ]
      },
      {
        category: '账单解析与规则治理',
        items: [
          { name: '有知有行 CSV/XLSX', role: 'Rust 原生幂等导入与投资估值记录' },
          { name: '招行 EML / PDF', role: '信用卡邮件与银行流水原生解析' },
          { name: '规则引擎', role: '商户映射、分类规则、互转白名单与排除项' },
          { name: '一键隐私遮罩', role: '全视图金额即时脱敏保护' }
        ]
      },
      {
        category: '加密同步与回归保障',
        items: [
          { name: 'keep-sync-cos', role: '共享腾讯云 COS 端到端加密同步引擎' },
          { name: 'Argon2id + XChaCha20', role: 'kwsync2_ 通道加密与 BLAKE3 完整性校验' },
          { name: '冲突备份与合并', role: '双端并发修改自动备份冲突库并执行合并' },
          { name: '差分回归测试', role: 'boundaries / rust:regression / diff:core 锁定口径' }
        ]
      }
    ],
    familyTitle: '知系 · Keep Suite 产品家族',
    familyDesc: '三款克制安静的本地优先个人应用，共享品牌固化资产、Design Tokens 与独立隔离的端到端加密同步引擎。',
    currentLabel: '当前项目',
    visitSite: '项目主页',
    visitRepo: 'GitHub',
    licenseTitle: '本地优先 · 透明可审计',
    licenseDesc: 'KeepWise 由 gameknife 维护，完整源码与工程文档开放可查，欢迎 Star、试用或自行构建便携版。',
    starBtn: '在 GitHub 上 Star KeepWise'
  }
}

export const enUS: I18nContent = {
  meta: {
    appId: 'keepwise',
    repoUrl: 'https://github.com/gameknife/KeepWise',
    releasesUrl: 'https://github.com/gameknife/KeepWise/releases',
    license: 'Open Source'
  },
  hero: {
    badge: 'KEEP SUITE · BALANCE YOUR WEALTH',
    title1: 'Private-banking clarity for personal wealth.',
    title2: 'Native Rust analytics with zero-knowledge sync',
    subtitle:
      'KeepWise unifies net-worth structure, investment returns, FIRE progress, multi-source idempotent statement imports, and one-click privacy masking inside a local SQLite ledger synced end-to-end across desktop and Android.',
    quickstart: 'Quick Start',
    github: 'GitHub Repo',
    docs: 'Documentation →',
    scrollHint: 'Scroll to explore',
    platformTags: ['Windows / macOS / Linux', 'Android App', 'Emerald Palette · 4 Themes', 'Rust Core'],
    scenes: [
      {
        name: 'Desktop Wealth Overview',
        title: 'KeepWise.exe · Porcelain Light · Emerald',
        desc: 'Net worth, Sankey asset allocation, investable share, and debt ratio in one serene view with one-click privacy masking',
        image: '/screenshots/keepwise-desktop-light.png',
        frame: 'desktop',
        hud: ['Tauri 2 + Rust', 'SQLite Ledger', 'kwsync2_ E2E Sync']
      },
      {
        name: 'Android Companion',
        title: 'KeepWise Android · Quick Entry & Cloud Sync',
        desc: 'Card-based mobile workspace with instant investment & valuation entry and encrypted one-tap sync',
        image: '/screenshots/keepwise-mobile-light.png',
        frame: 'mobile',
        hud: ['Native Android', 'Quick Entry', 'COS Bi-Dir Merge'],
        highlights: [
          'Instant top shortcuts for updating returns and asset valuations',
          'Full access to Wealth, Investment Return, FIRE, Income, Spending & Markdown export',
          'One-tap privacy mask protects figures in public spaces',
          'Argon2id + XChaCha20-Poly1305 encrypted sync with automatic conflict backup & merge'
        ]
      }
    ]
  },
  features: {
    badge: 'CORE CAPABILITIES',
    title: 'Why choose KeepWise?',
    desc: 'Never hand your financial history to a third-party SaaS. Every statement parse, return calculation, and encryption step runs locally in Rust under strict baseline regression tests.',
    items: [
      {
        icon: 'chart',
        title: 'Wealth Overview & Native Rust Analytics',
        summary: 'Core financial metrics computed natively in Rust and locked by diff-regression baselines for fast, trustworthy numbers.',
        glowColor: 'rgba(13, 148, 136, 0.14)',
        points: [
          'Net-worth curve, Sankey allocation breakdown, investable ratio, and debt ratio at a glance',
          'Investment return analytics with asset and benchmark comparisons across custom ranges',
          'FIRE progress tracking tied to investable assets, annual spending, and savings rate',
          'One-click Markdown asset snapshot export ready for personal reviews or AI analysis'
        ]
      },
      {
        icon: 'file',
        title: 'Idempotent Multi-Source Statement Import',
        summary: 'Built-in Rust parsers import bank and portfolio exports cleanly with automatic deduplication.',
        glowColor: 'rgba(14, 165, 233, 0.14)',
        points: [
          'Native support for YouZhiYouXing CSV / XLSX asset and investment exports',
          'Native Rust parsers for CMB credit card EML statements and CMB bank PDF logs',
          'Fast manual entry for asset valuations, investment snapshots, and cashflows',
          'Rule CSVs persist directly inside SQLite and remain exportable anytime'
        ]
      },
      {
        icon: 'sliders',
        title: 'Rule Engine, Accounts & Privacy Mask',
        summary: 'Refine categorization accuracy with transparent rules and mask sensitive figures with a single click.',
        glowColor: 'rgba(13, 148, 136, 0.12)',
        points: [
          'Manage merchant mappings, category rules, bank transfer whitelists, and analysis exclusions',
          'Automated merchant category suggestions speed up cleaning recurring statements',
          'Structured account catalog with notes across cash, investments, real estate, and liabilities',
          'Global one-click privacy mask paired with a 34px overlay titlebar and collapsible sidebar'
        ]
      },
      {
        icon: 'shield',
        title: 'Portable Ledger & Encrypted COS Sync',
        summary: 'Run in portable single-folder mode or OS standard directories with zero-knowledge multi-device sync.',
        glowColor: 'rgba(15, 118, 110, 0.14)',
        points: [
          'Argon2id (keepwise-sync-key::{ws}) + XChaCha20-Poly1305 + BLAKE3 verification',
          'Isolated keepwise-sync channel & kwsync2_ share codes (backward compatible with kwsync1_)',
          'Concurrent multi-device edits back up conflicts and merge SQLite records safely',
          'In-process memory sync lock self-heals after crashes under a strict CSP boundary'
        ]
      }
    ]
  },
  showcase: {
    badge: 'VIEWS & MODULES',
    title: 'From daily entries to long-term allocation in one view',
    desc: 'Desktop and Android share @keep-suite/tokens with Porcelain Light / Obsidian Dark and 4 curated palettes.',
    paletteNote: 'Defaults to Private-Banking Emerald, switchable anytime among Cobalt, Emerald, Sage, and Warm Gold',
    categories: [
      { id: 'all', name: 'All Modules' },
      { id: 'wealth', name: 'Wealth & Return' },
      { id: 'cashflow', name: 'Cashflow & FIRE' },
      { id: 'data', name: 'Import & Governance' }
    ],
    cards: [
      {
        id: 'overview',
        name: 'Wealth Overview & Sankey',
        category: 'wealth',
        categoryName: 'Wealth & Return',
        subtitle: 'Net Worth & Sankey',
        desc: 'Track net worth, total assets, investable capital, and liabilities with a visual Sankey allocation breakdown.',
        tags: ['Net Worth', 'Sankey Flow', 'Debt Ratio', 'Custom Ranges'],
        meta: 'Native Rust Core'
      },
      {
        id: 'investment',
        name: 'Investment Return & Benchmarks',
        category: 'wealth',
        categoryName: 'Wealth & Return',
        subtitle: 'Return & Benchmark',
        desc: 'Measure annualized returns, period net growth, and portfolio curves compared against chosen benchmarks.',
        tags: ['Annualized IRR', 'Net Growth', 'Benchmarks', 'Snapshots'],
        meta: 'Regression-Locked'
      },
      {
        id: 'fire',
        name: 'FIRE Progress & Budgeting',
        category: 'cashflow',
        categoryName: 'Cashflow & FIRE',
        subtitle: 'Financial Independence',
        desc: 'Compute FIRE freedom percentage from investable capital and baseline expenses to track long-term milestones.',
        tags: ['FIRE Ratio', 'Investable Base', 'Budgeting', 'Long-Term'],
        meta: 'Desktop + Android'
      },
      {
        id: 'cashflow',
        name: 'Spending & Income Analytics',
        category: 'cashflow',
        categoryName: 'Cashflow & FIRE',
        subtitle: 'Consumption & Salary',
        desc: 'Filter out internal bank transfers and excluded items to see true category spending and annual income trends.',
        tags: ['Categories', 'Salary Trends', 'Transfer Filter', 'Privacy Mask'],
        meta: 'Zero SaaS Upload'
      },
      {
        id: 'import',
        name: 'Statement Importer & Rules',
        category: 'data',
        categoryName: 'Import & Governance',
        subtitle: 'CSV / XLSX / EML / PDF',
        desc: 'Idempotently import YouZhiYouXing spreadsheets, CMB credit card EMLs, and bank PDFs with smart rule suggestions.',
        tags: ['CSV / XLSX', 'CMB EML', 'CMB PDF', 'Rule CSV'],
        meta: 'Idempotent SQLite'
      },
      {
        id: 'export',
        name: 'Markdown Snapshot & Sync',
        category: 'data',
        categoryName: 'Import & Governance',
        subtitle: 'AI Snapshot & COS Sync',
        desc: 'Export structured Markdown wealth snapshots for review or AI workflows and sync securely across devices via COS.',
        tags: ['Markdown Export', 'Android Entry', 'kwsync2_', 'Conflict Merge'],
        meta: 'keepwise-sync'
      }
    ]
  },
  specs: {
    badge: 'LOCAL-FIRST & SECURITY',
    title: 'Strict security boundaries & regression-locked accuracy',
    desc: 'All calculations and encryption stay on-device in Rust, backed by strict CSP, boundary checks, and core diff-regression tests.',
    metrics: [
      { val: '100%', unit: 'Local', label: 'SQLite Ledger', sub: 'keepwise.db portable & standard modes' },
      { val: 'XChaCha20', unit: '+ Argon2id', label: 'Zero-Knowledge Sync', sub: 'BLAKE3 verified ciphertext on COS' },
      { val: '4', unit: 'Formats', label: 'Native Parsers', sub: 'CSV / XLSX / CMB EML / Bank PDF' },
      { val: 'Rust', unit: 'Core', label: 'Regression-Locked', sub: 'Boundaries + Rust + diff-core suites' }
    ],
    tableTitle: 'KeepWise Specifications & Storage Modes',
    tableEnv: 'Tauri 2 · React 19 · TypeScript 5.8 · Rust · SQLite',
    tableHeaders: ['Item', 'Specification / Path', 'Details'],
    rows: [
      { item: 'Bundle ID', value: 'com.gameknife.keepwise', detail: 'KeepWise, part of the Keep Suite family', highlight: true },
      { item: 'Default Palette', value: 'Emerald (emerald)', detail: 'Porcelain Light / Obsidian Dark × 4 shared suite palettes' },
      { item: 'Target Platforms', value: 'Win / macOS / Linux + Android', detail: 'Native desktop app + Android mobile workspace' },
      { item: 'Portable Mode', value: 'keepwise.db · .keepwise-sync/', detail: 'Activated when keepwise.db, keepwise.portable, or KEEPWISE_PORTABLE=1 is present', highlight: true },
      { item: 'Standard Mode', value: 'app_local_data_dir/ledger/', detail: 'Ledger stored in ledger/keepwise.db; sync config in app_config_dir/sync/' },
      { item: 'COS Sync Channel', value: 'keepwise-sync/{ws}', detail: 'Share prefix kwsync2_ (compat kwsync1_) · snapshot .kwsnap · auto conflict merge', highlight: true },
      { item: 'Security & Privacy', value: 'Strict CSP + Privacy Mask', detail: 'Local Rust crypto & analytics, one-click masking, self-healing sync lock' }
    ],
    footerLabel: 'Run regression & release checks:',
    footerCode: 'npm run test:boundaries && npm run test:rust:regression && npm run desktop:release:check'
  },
  quickstart: {
    badge: 'QUICK START',
    title: 'Launch portably or build from source',
    desc: 'Run KeepWise.exe portably on Windows, or pair with sibling keep-suite-kit for desktop development, regression checks, and Android builds.',
    copied: 'Copied',
    copyBtn: 'Copy',
    platforms: [
      {
        id: 'portable',
        name: 'Portable (Windows)',
        icon: '⚡',
        html: `<span class="c-comment"># 1. Place KeepWise.exe in any folder and create a keepwise.portable marker</span>
<span class="c-cmd">New-Item</span> -ItemType File -Name keepwise.portable

<span class="c-comment"># 2. Launch KeepWise.exe (stores keepwise.db & .keepwise-sync/ alongside the EXE)</span>
<span class="c-cmd">.\\KeepWise.exe</span>`,
        raw: `New-Item -ItemType File -Name keepwise.portable\n.\\KeepWise.exe`
      },
      {
        id: 'dev',
        name: 'Local Dev & Tests',
        icon: '🛠️',
        html: `<span class="c-comment"># 1. Clone and build sibling keep-suite-kit</span>
<span class="c-cmd">git clone</span> https://github.com/gameknife/keep-suite-kit.git ../keep-suite-kit
<span class="c-cmd">cd</span> ../keep-suite-kit && npm install && npm run build

<span class="c-comment"># 2. Install KeepWise dependencies and launch Tauri dev mode</span>
<span class="c-cmd">cd</span> ../KeepWise/apps/keepwise-tauri && npm install
<span class="c-cmd">npm run tauri:dev</span>

<span class="c-comment"># 3. Run frontend and Rust unit tests</span>
<span class="c-cmd">npm run test:frontend</span> && <span class="c-cmd">npm run test:rust</span>`,
        raw: `git clone https://github.com/gameknife/keep-suite-kit.git ../keep-suite-kit\ncd ../keep-suite-kit && npm install && npm run build\ncd ../KeepWise/apps/keepwise-tauri && npm install\nnpm run tauri:dev`
      },
      {
        id: 'build',
        name: 'Windows Single EXE',
        icon: '📦',
        html: `<span class="c-comment"># Build portable single-file KeepWise.exe (with embedded custom-protocol assets)</span>
<span class="c-cmd">cd</span> apps/keepwise-tauri
<span class="c-cmd">.\\scripts\\build_keepwise_portable.ps1</span>

<span class="c-comment"># Output: apps/keepwise-tauri/dist-portable/KeepWise.exe</span>`,
        raw: `cd apps/keepwise-tauri\n.\\scripts\\build_keepwise_portable.ps1`
      },
      {
        id: 'android',
        name: 'Android Build',
        icon: '📱',
        html: `<span class="c-comment"># Requires: JDK 17 · Android SDK/NDK · adb · Rust target aarch64-linux-android</span>
<span class="c-cmd">cd</span> apps/keepwise-tauri
<span class="c-cmd">npx tauri android init</span>

<span class="c-comment"># Sync baked Keep Suite icons and package APK/AAB</span>
<span class="c-cmd">python</span> ../../../keep-suite-kit/scripts/sync-app-icons.py
<span class="c-cmd">npx tauri android build</span>`,
        raw: `cd apps/keepwise-tauri\nnpx tauri android init\npython ../../../keep-suite-kit/scripts/sync-app-icons.py\nnpx tauri android build`
      }
    ],
    footerTip: 'Check the Documentation section for supported statement formats, rule governance, and full regression suites.'
  },
  ecosystem: {
    badge: 'TECH STACK & KEEP SUITE',
    title: 'Native Rust finance core · Keep Suite Family',
    desc: 'Engineered with Tauri 2, Rust, and SQLite, sharing unified brand assets, tokens, and encrypted COS sync with KeepDesk and KeepPace.',
    groups: [
      {
        category: 'Native Shell & Finance Core',
        items: [
          { name: 'Tauri 2', role: 'Desktop + Android runtime with strict CSP sandbox' },
          { name: 'Rust Stable', role: 'Analytics core, statement parsers & cryptography' },
          { name: 'SQLite (keepwise.db)', role: 'Local ledger & persistent rule CSV storage' },
          { name: 'keep-tauri-core', role: 'Portable/standard paths & overlay titlebar' }
        ]
      },
      {
        category: 'Frontend & Visualizations',
        items: [
          { name: 'React 19 + TS 5.8', role: 'Modular wealth views & mobile workspace' },
          { name: 'Vite 7', role: 'Fast dev server & embedded asset bundler' },
          { name: '@keep-suite/tokens', role: 'Porcelain Light / Obsidian Dark × 4 palettes' },
          { name: 'Markdown Snapshot', role: 'Structured wealth export for review & AI tools' }
        ]
      },
      {
        category: 'Importers & Rule Governance',
        items: [
          { name: 'YouZhiYouXing CSV/XLSX', role: 'Idempotent portfolio & asset valuation import' },
          { name: 'CMB EML / PDF', role: 'Native credit card email & bank statement parsing' },
          { name: 'Rule Center', role: 'Merchant maps, categories, transfer whitelists' },
          { name: 'Privacy Mask', role: 'Instant one-click hiding of all currency figures' }
        ]
      },
      {
        category: 'Encrypted Sync & Verification',
        items: [
          { name: 'keep-sync-cos', role: 'Shared Tencent COS E2E encrypted sync crate' },
          { name: 'Argon2id + XChaCha20', role: 'kwsync2_ encryption & BLAKE3 integrity check' },
          { name: 'Conflict Auto-Merge', role: 'Backs up conflicts & merges concurrent edits' },
          { name: 'Regression Suites', role: 'Boundaries, Rust regression & diff-core checks' }
        ]
      }
    ],
    familyTitle: 'The Keep Suite Family',
    familyDesc: 'Three calm, local-first personal apps sharing unified brand assets, design tokens, and isolated end-to-end encrypted COS sync.',
    currentLabel: 'Current App',
    visitSite: 'Website',
    visitRepo: 'GitHub',
    licenseTitle: 'Local-First · Transparent & Auditable',
    licenseDesc: 'KeepWise is maintained by gameknife. Explore the repository, inspect the Rust core, or build your own portable desktop binary.',
    starBtn: 'Star KeepWise on GitHub'
  }
}
