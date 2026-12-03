export interface I18nContent {
  meta: {
    appId: 'keeppace' | 'keepwise' | 'keepdesk' | 'keepflow'
    /** used for release asset names, e.g. KeepWise-windows-x64.exe */
    appName: string
    repoUrl: string
    releasesUrl: string
    /** true once a downloadable build is published on GitHub Releases */
    hasRelease: boolean
  }
  hero: {
    eyebrow: string
    title: string
    tagline: string
    subtitle: string
    primaryCta: string
    secondaryCta: string
    platforms: string[]
    image: string
    imageAlt: string
    mobileImage?: string
    mobileImageAlt?: string
  }
  features: {
    badge: string
    title: string
    desc: string
    items: Array<{
      id: string
      eyebrow: string
      title: string
      desc: string
      points: string[]
      image: string
      alt: string
      /** split: text beside image (alternating sides); wide: text above a full-width image */
      layout: 'split' | 'wide'
      frame: 'window' | 'phone'
      /** optional display cap in CSS px for narrow crops */
      maxWidth?: number
    }>
    moreTitle: string
    more: Array<{ icon: string; title: string; desc: string }>
  }
  privacy: {
    badge: string
    title: string
    desc: string
    items: Array<{ icon: string; title: string; desc: string }>
    linkText: string
    linkHref: string
  }
  getApp: {
    title: string
    desc: string
    downloadWin: string
    downloadWinSub: string
    downloadMac: string
    downloadMacSub: string
    allReleases: string
    guide: string
    guideHref: string
    source: string
    note: string
    noteNoRelease: string
  }
  family: {
    title: string
    desc: string
    currentLabel: string
    visit: string
  }
}

export const zhCN: I18nContent = {
  meta: {
    appId: 'keepwise',
    appName: 'KeepWise',
    repoUrl: 'https://github.com/gameknife/KeepWise',
    releasesUrl: 'https://github.com/gameknife/KeepWise/releases',
    hasRelease: true
  },
  hero: {
    eyebrow: '知衡 · KeepWise',
    title: '知盈亏，衡资产。',
    tagline: '一本安静的纸本家庭财富手记',
    subtitle:
      '净资产、投资收益、日常收支、FIRE 进度与脱敏分享海报，收进同一个沉翠纸本应用里。账本留在你自己的设备上，不注册、不上传、不推销理财。',
    primaryCta: '获取 KeepWise',
    secondaryCta: '看看它能做什么',
    platforms: ['Windows', 'macOS', 'Linux', 'Android'],
    image: '/screenshots/keepwise-desktop-light.webp',
    imageAlt: 'KeepWise 桌面端森系手记财富总览：扉页、净资产与总资产卡片、资产构成流向图',
    mobileImage: '/screenshots/keepwise-mobile-light.webp',
    mobileImageAlt: 'KeepWise Android 端首页：纸本净资产扉页、快捷记账入口与各项财务指标'
  },
  features: {
    badge: '主要功能',
    title: '每个月花十分钟，把家底理得清清楚楚',
    desc: '不必再维护越来越乱的表格。导入一份账单或更新一次估值，KeepWise 用克制的纸本版式把数字整理成一眼能读懂的脉络。',
    items: [
      {
        id: 'wealth',
        eyebrow: '财富总览与流向',
        title: '钱都在哪儿，一张流向图讲明白',
        desc: '现金、不动产、投资各占多少，扣除负债之后还剩多少净资产，用桑基流向图和分账户明细一起展开；下翻还能回看各期堆叠资产走势。',
        points: [
          '现金、投资、不动产、负债按需勾选筛选',
          '资产流向图叠加可投资产 / 全部资产占比明细',
          '按近三月、今年、近一年或成立以来追踪财富曲线'
        ],
        image: '/screenshots/feature-wealth.webp',
        alt: 'KeepWise 资产构成桑基流向图与分账户占比明细',
        layout: 'split',
        frame: 'window'
      },
      {
        id: 'returns',
        eyebrow: '投资收益与基准',
        title: '剔除资金进出，算出真正的投资回报',
        desc: '采用修正迪茨法核算组合与单账户真实收益率、年化回报与最大回撤，并将累计收益曲线与沪深 300、标普 500、恒生指数放在同一张图里对比。',
        points: [
          '精确核算区间收益率、年化回报与期末净增长',
          '一键叠加沪深 300、标普 500、恒生指数走势对照',
          '分账户收益排行，看清哪笔配置真正贡献回报'
        ],
        image: '/screenshots/feature-returns.webp',
        alt: 'KeepWise 投资收益页：区间收益率、年化回报、累计收益率曲线与指数基准对比',
        layout: 'split',
        frame: 'window'
      },
      {
        id: 'fire',
        eyebrow: 'FIRE 进度与预算',
        title: '离财务自由还有多远，按你的口径诚实估算',
        desc: '结合可投资产、自定义安全提取率与年度预算，实时测算财务自由度与覆盖年数。支持在设置中开启「可投资金扣除负债」，给出更保守务实的自由度读数。',
        points: [
          '自由度、覆盖年数、目标资产与距离目标一目了然',
          '支持「可投资金扣除全部负债」口径开关，同步体现于导出报告',
          '年度预算执行与月度收支偏差表，随时复盘节余节奏'
        ],
        image: '/screenshots/feature-fire.webp',
        alt: 'KeepWise FIRE 进度与预算复盘页：自由度、扣除负债后的可投资金、覆盖年数与月度复盘',
        layout: 'split',
        frame: 'window'
      },
      {
        id: 'poster',
        eyebrow: '知衡手记分享海报',
        title: '想分享今年的收益，又不想暴露具体金额',
        desc: '内置 5 种 1080 × 1440 纸本浅色 / 墨玉夜读封面手记海报（投资收益、净资产、资产配置、年度账单、FIRE 进度），采用 Keep Serif 衬线排版。默认隐藏全部具体金额，只展收益率、占比与指数。',
        points: [
          '默认「隐藏金额」，也支持按需切换「只露量级」或「显示金额」',
          '绝不出现账户名与交易明细，可写一句当期感想落款',
          '一键复制图片或保存高清 PNG，复盘与分享两相宜'
        ],
        image: '/screenshots/feature-poster.webp',
        alt: 'KeepWise 知衡手记分享海报：五类海报切换、纸本浅色与墨玉夜读质感、隐藏金额隐私开关',
        layout: 'split',
        frame: 'window'
      },
      {
        id: 'mobile',
        eyebrow: '手机端',
        title: '收益、FIRE 进度、收支，随手就能记和看',
        desc: 'Android 端同样换上森系手记纸本净资产扉页，首页直达「更新收益」和「更新资产」；电脑与手机通过腾讯云 COS 端到端加密同步，随时记一笔都不丢。',
        points: [
          '顶部净资产纸本扉页，首页一键录入投资快照与资产估值',
          '财富总览、投资收益、FIRE 进度、收入与消费指标一目了然',
          '同样支持一键隐藏金额与分享手记海报，双端加密同步'
        ],
        image: '/screenshots/keepwise-mobile-light.webp',
        alt: 'KeepWise Android 首页：净资产纸本扉页、更新收益与更新资产快捷入口、各项指标卡片',
        layout: 'split',
        frame: 'phone'
      }
    ],
    moreTitle: '还有这些',
    more: [
      {
        icon: 'file',
        title: '多源账单导入，不重复记账',
        desc: '支持有知有行 CSV / XLSX、招行信用卡 EML 与招行流水 PDF，重复导入自动幂等去重。'
      },
      {
        icon: 'sliders',
        title: '分类规则与互转过滤',
        desc: '自动识别自有账户互转并支持商户智能分类建议，看清钱真正花在了哪里。'
      },
      {
        icon: 'eyeOff',
        title: '一键隐藏金额',
        desc: '在公司、地铁或投屏时，一下把全应用所有具体数字遮住。'
      },
      {
        icon: 'download',
        title: '内置签名自动更新',
        desc: '启动自动检查新版本并校验 minisign 签名，一键原位替换升级，保留全部本地账本。'
      },
      {
        icon: 'palette',
        title: '森系手记纸本与双明暗',
        desc: '全新燕麦纸底配沉翠色板与 Keep Serif 衬线字，支持浅色 / 夜读深色与四套知系色板。'
      },
      {
        icon: 'wallet',
        title: 'Markdown 资产快照导出',
        desc: '一键导出结构化 Markdown 财务报告，便于年度归档或脱敏后交由 AI 复盘配置。'
      }
    ]
  },
  privacy: {
    badge: '隐私',
    title: '你的账本，只在你手里',
    desc: '财务数据是最私密的数据之一。KeepWise 从一开始就没有服务器、没有账号体系。',
    items: [
      {
        icon: 'folder',
        title: '数据存在本机',
        desc: '整本账就是一个本地 SQLite 文件，可以放在文件夹或 U 盘里随身带走，随时备份。'
      },
      {
        icon: 'lock',
        title: '同步前先加密',
        desc: '多设备同步时，数据在你的设备上经 Argon2id + XChaCha20-Poly1305 加密后才上传，云端只看得到密文。'
      },
      {
        icon: 'shield',
        title: '不需要注册',
        desc: '没有账号、没有广告、没有理财推荐，打开就能用。'
      },
      {
        icon: 'git',
        title: '代码完全公开',
        desc: '所有源码都在 GitHub 上，数据怎么算、存在哪，任何人都可以审查。'
      }
    ],
    linkText: '了解同步与隐私的技术细节',
    linkHref: '/docs/sync-and-privacy'
  },
  getApp: {
    title: '开始用 KeepWise 记下你的家底',
    desc: 'Windows 版是一个免安装的单文件，放进任意文件夹就能用；macOS 版同时支持 Apple 芯片和 Intel 芯片。内置签名自动更新，后续升级点一下就好。',
    downloadWin: '下载 Windows 版',
    downloadWinSub: 'Windows 10 / 11 · 免安装单文件',
    downloadMac: '下载 macOS 版',
    downloadMacSub: 'macOS 11+ · Apple 芯片与 Intel',
    allReleases: '全部版本与更新说明',
    guide: '安装与更新指南',
    guideHref: '/docs/getting-started',
    source: '在 GitHub 上查看',
    note: '免费、开源。macOS 版首次打开时，请在「访达」里右键点按应用并选择「打开」。Android 与 Linux 版可按安装指南自行构建。',
    noteNoRelease: '安装包正在准备中，目前可以按安装指南从源码构建。免费、开源。'
  },
  family: {
    title: '知系 · Keep Suite',
    desc: 'KeepWise 是知系的一员。四款应用共享同一套纸本美学与加密同步基因，各管一件事，数据都只留在你自己手里。',
    currentLabel: '当前',
    visit: '去看看'
  }
}

export const enUS: I18nContent = {
  meta: {
    appId: 'keepwise',
    appName: 'KeepWise',
    repoUrl: 'https://github.com/gameknife/KeepWise',
    releasesUrl: 'https://github.com/gameknife/KeepWise/releases',
    hasRelease: true
  },
  hero: {
    eyebrow: 'KeepWise',
    title: 'Know where you stand.',
    tagline: 'A calm paper-toned wealth journal for you and your family',
    subtitle:
      'Net worth, investment returns, spending, FIRE progress and privacy-first share posters — together in one serene native app. Your ledger stays on your own devices. No sign-up, no uploads, no product pitches.',
    primaryCta: 'Get KeepWise',
    secondaryCta: 'See what it does',
    platforms: ['Windows', 'macOS', 'Linux', 'Android'],
    image: '/screenshots/keepwise-desktop-light.webp',
    imageAlt: 'KeepWise desktop paper-toned wealth overview with cover header, net worth cards and Sankey flow chart',
    mobileImage: '/screenshots/keepwise-mobile-light.webp',
    mobileImageAlt: 'KeepWise Android home screen with compact net worth cover and live financial summary tiles'
  },
  features: {
    badge: 'Features',
    title: 'Ten minutes a month to see your whole financial picture',
    desc: 'Stop maintaining a spreadsheet that keeps getting messier. Add an entry or import a statement, and KeepWise turns the numbers into a calm paper journal you can read at a glance.',
    items: [
      {
        id: 'wealth',
        eyebrow: 'Wealth & asset flow',
        title: 'Where your money lives, drawn in one clear flow',
        desc: 'See how cash, property and investments add up and what remains after liabilities — rendered as an interactive Sankey diagram paired with account shares and stacked wealth trends.',
        points: [
          'Toggle investments, cash, property and liabilities independently',
          'Sankey flow chart paired with investable and full account breakdown',
          'Track net worth changes over a quarter, year-to-date or all time'
        ],
        image: '/screenshots/feature-wealth.webp',
        alt: 'KeepWise asset flow Sankey diagram and per-account allocation breakdown',
        layout: 'split',
        frame: 'window'
      },
      {
        id: 'returns',
        eyebrow: 'Returns & benchmarks',
        title: 'True investment return, stripped of deposits and withdrawals',
        desc: 'Modified Dietz calculations separate real gains from cash flows, showing period return, annualized return and max drawdown alongside CSI 300, S&P 500 and Hang Seng benchmarks.',
        points: [
          'Accurate period return, annualized rate and net investment growth',
          'Overlay CSI 300, S&P 500 and Hang Seng index curves side by side',
          'Compare return contributions across every investment account'
        ],
        image: '/screenshots/feature-returns.webp',
        alt: 'KeepWise investment returns view with annualized return, cumulative curve and benchmark comparison',
        layout: 'split',
        frame: 'window'
      },
      {
        id: 'fire',
        eyebrow: 'FIRE & annual budget',
        title: 'Measure financial independence on your own conservative terms',
        desc: 'Combine investable assets, your chosen withdrawal rate and annual budget to estimate freedom ratio and coverage years — including an option to deduct all liabilities from investable capital.',
        points: [
          'Freedom ratio, years covered, target assets and gap at a glance',
          'Optional “deduct liabilities from investable capital” switch across UI & exports',
          'Annual budget tracking and monthly variance review in one place'
        ],
        image: '/screenshots/feature-fire.webp',
        alt: 'KeepWise FIRE progress and monthly budget review showing liability-adjusted freedom ratio',
        layout: 'split',
        frame: 'window'
      },
      {
        id: 'poster',
        eyebrow: 'Privacy-first share posters',
        title: 'Share your year’s progress without revealing exact figures',
        desc: 'Generate five 1080 × 1440 cover-style posters (returns, net worth, allocation, yearly spending, FIRE) in light paper or night emerald, typeset in Keep Serif. Exact amounts stay hidden by default.',
        points: [
          'Hidden amounts by default — opt into magnitude-only or full figures anytime',
          'Account names and individual transactions never appear on a poster',
          'Add a personal note and copy or save crisp PNGs in one click'
        ],
        image: '/screenshots/feature-poster.webp',
        alt: 'KeepWise share poster studio with five poster kinds, paper/night finishes and amount privacy modes',
        layout: 'split',
        frame: 'window'
      },
      {
        id: 'mobile',
        eyebrow: 'On your phone',
        title: 'Returns, FIRE progress and spending in your pocket',
        desc: 'The Android app shares the same paper-toned cover header and puts quick actions up front: log returns or asset valuations in seconds, synced end-to-end encrypted with your desktop.',
        points: [
          'Compact net worth cover with one-tap return and valuation entry',
          'Wealth, annualized return, FIRE, income and spending summaries up front',
          'Built-in privacy mask, share posters and encrypted COS sync'
        ],
        image: '/screenshots/keepwise-mobile-light.webp',
        alt: 'KeepWise Android home screen with net worth cover and live metric tiles',
        layout: 'split',
        frame: 'phone'
      }
    ],
    moreTitle: 'And also',
    more: [
      {
        icon: 'file',
        title: 'Statement import, no duplicates',
        desc: 'Imports YouZhiYouXing CSV/XLSX and China Merchants Bank EML/PDF natively. Re-importing never double-counts.'
      },
      {
        icon: 'sliders',
        title: 'Rules & transfer filtering',
        desc: 'Filters out transfers between your own accounts and suggests merchant categories automatically.'
      },
      {
        icon: 'eyeOff',
        title: 'Hide amounts in one tap',
        desc: 'At work, on the train or sharing your screen — mask every number instantly.'
      },
      {
        icon: 'download',
        title: 'Signed built-in updates',
        desc: 'Checks GitHub Releases on launch, verifies minisign signatures and updates in place while keeping your ledger intact.'
      },
      {
        icon: 'palette',
        title: 'Warm paper & night themes',
        desc: 'Oat-paper ground with deep emerald accent and bundled Keep Serif, plus dark mode and all four Keep Suite palettes.'
      },
      {
        icon: 'wallet',
        title: 'Markdown wealth snapshots',
        desc: 'Export structured Markdown snapshots for annual reviews or privacy-checked AI portfolio analysis.'
      }
    ]
  },
  privacy: {
    badge: 'Privacy',
    title: 'Your ledger stays with you',
    desc: 'Financial data is about as personal as it gets. KeepWise has never had a server or an account system.',
    items: [
      { icon: 'folder', title: 'Stored on your device', desc: 'Your whole ledger is one local SQLite file. Carry it on a USB stick or back it up however you like.' },
      { icon: 'lock', title: 'Encrypted before sync', desc: 'When syncing devices, data is encrypted on-device with Argon2id + XChaCha20-Poly1305 first. The cloud only ever sees ciphertext.' },
      { icon: 'shield', title: 'No sign-up', desc: 'No account, no ads, no investment recommendations. Just open it and go.' },
      { icon: 'git', title: 'Fully open source', desc: 'All the code is on GitHub. Anyone can check how numbers are calculated and where data goes.' }
    ],
    linkText: 'Technical details on sync and privacy',
    linkHref: '/en/docs/sync-and-privacy'
  },
  getApp: {
    title: 'Start tracking your wealth with KeepWise',
    desc: 'On Windows it is a single portable file — drop it in any folder and run. The Mac version runs natively on both Apple silicon and Intel, with signed in-place auto-updates built right in.',
    downloadWin: 'Download for Windows',
    downloadWinSub: 'Windows 10 / 11 · portable .exe',
    downloadMac: 'Download for macOS',
    downloadMacSub: 'macOS 11+ · Apple silicon & Intel',
    allReleases: 'All releases & notes',
    guide: 'Install & update guide',
    guideHref: '/en/docs/getting-started',
    source: 'View on GitHub',
    note: 'Free and open source. On first launch on macOS, right-click the app in Finder and choose Open. Android and Linux builds can be made by following the guide.',
    noteNoRelease: 'Installers are on the way. For now, follow the installation guide to build from source. Free and open source.'
  },
  family: {
    title: 'The Keep Suite',
    desc: 'KeepWise is part of the Keep Suite: four apps sharing one paper-toned craft and encrypted sync core, each focused on one part of life, all keeping your data yours.',
    currentLabel: 'You are here',
    visit: 'Take a look'
  }
}
