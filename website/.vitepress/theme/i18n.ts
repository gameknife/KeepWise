export interface I18nContent {
  meta: {
    appId: 'keeppace' | 'keepwise' | 'keepdesk'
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
    tagline: '一个只属于你自己的家庭财富账本',
    subtitle:
      '净资产、投资收益、日常收支和财务自由进度，放进同一个安静的应用里。账本存在你自己的电脑上，不注册、不上传、不推销理财。',
    primaryCta: '获取 KeepWise',
    secondaryCta: '看看它能做什么',
    platforms: ['Windows', 'macOS', 'Linux', 'Android'],
    image: '/screenshots/keepwise-desktop-light.webp',
    imageAlt: 'KeepWise 桌面端财富总览',
    mobileImage: '/screenshots/keepwise-mobile-light.webp',
    mobileImageAlt: 'KeepWise Android 端首页'
  },
  features: {
    badge: '主要功能',
    title: '每个月花十分钟，把家底理清楚',
    desc: '不用再维护一张越来越乱的 Excel。记一笔、导一份账单，KeepWise 会把数字整理成你一眼能看懂的样子。',
    items: [
      {
        id: 'overview',
        eyebrow: '财富总览',
        title: '一眼看清，现在到底有多少钱',
        desc: '净资产、总资产、可投资产和负债分别是多少，比上个月多了还是少了，打开应用第一屏就告诉你。',
        points: [
          '按近三月、今年、成立以来等区间回看变化',
          '资产配置比例和负债率自动算好',
          '投资、现金、不动产、负债可以单独筛选查看'
        ],
        image: '/screenshots/feature-overview.webp',
        alt: '财富总览中的净资产、总资产、可投资产与总负债卡片',
        layout: 'wide',
        frame: 'window'
      },
      {
        id: 'sankey',
        eyebrow: '资产结构',
        title: '钱都在哪儿，一张图讲明白',
        desc: '现金、房产、投资各占多少，减掉负债之后还剩多少净资产——用一张流向图画出来，比任何表格都直观。',
        points: ['每类资产的金额与占比', '负债对净资产的影响清清楚楚', '跟家人对账时直接打开给他们看'],
        image: '/screenshots/feature-sankey.webp',
        alt: '资产构成流向图：现金、不动产、投资汇入总资产，再分为净资产与负债',
        layout: 'split',
        frame: 'window'
      },
      {
        id: 'mobile',
        eyebrow: '手机端',
        title: '收益、FIRE 进度、收支，随手就能看',
        desc: 'Android 版把最常用的入口放在首页：更新一下本月的投资收益、记一笔资产估值，顺手看看年化收益率和离财务自由还差多少。',
        points: [
          '首页直达「更新收益」和「更新资产」',
          '年化收益率、区间净增长一目了然',
          'FIRE 自由度、年度收入与消费随时查看',
          '在电脑和手机之间加密同步，两边都能记'
        ],
        image: '/screenshots/keepwise-mobile-light.webp',
        alt: 'KeepWise Android 首页：财富总览、投资收益、FIRE 进度、收入与消费分析',
        layout: 'split',
        frame: 'phone'
      }
    ],
    moreTitle: '还有这些',
    more: [
      {
        icon: 'chart',
        title: '投资收益对比',
        desc: '算出真实的年化收益率，并和你选的基准指数放在一起比。'
      },
      {
        icon: 'flame',
        title: 'FIRE 进度',
        desc: '根据可投资产和年度支出，估算你离财务自由走到了哪一步。'
      },
      {
        icon: 'wallet',
        title: '收入与消费分析',
        desc: '自动剔除自己账户之间的转账，看清钱真正花在了哪里。'
      },
      {
        icon: 'file',
        title: '导入账单，不重复记账',
        desc: '支持有知有行导出表格、招行信用卡电子账单与招行流水 PDF，重复导入也不会多记。'
      },
      {
        icon: 'sliders',
        title: '分类规则越用越准',
        desc: '常去的商户记一次规则，以后的账单自动归好类。'
      },
      {
        icon: 'eyeOff',
        title: '一键隐藏金额',
        desc: '在公司、地铁或投屏时，一下把所有数字遮住。'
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
        desc: '整本账就是一个本地文件，可以放在 U 盘里随身带走，也可以自己备份。'
      },
      {
        icon: 'lock',
        title: '同步前先加密',
        desc: '多设备同步时，数据在你的设备上加密后才上传，云端只看得到一堆密文。'
      },
      {
        icon: 'shield',
        title: '不需要注册',
        desc: '没有账号、没有广告、没有理财推荐，打开就能用。'
      },
      {
        icon: 'git',
        title: '代码完全公开',
        desc: '所有源码都在 GitHub 上，数据怎么算、存在哪，任何人都可以查。'
      }
    ],
    linkText: '了解同步与隐私的技术细节',
    linkHref: '/docs/sync-and-privacy'
  },
  getApp: {
    title: '开始用 KeepWise 记下你的家底',
    desc: 'Windows 版是一个免安装的单文件，放进任意文件夹就能用；macOS 版同时支持 Apple 芯片和 Intel 芯片。',
    downloadWin: '下载 Windows 版',
    downloadWinSub: 'Windows 10 / 11 · 免安装',
    downloadMac: '下载 macOS 版',
    downloadMacSub: 'macOS 11+ · Apple 芯片与 Intel',
    allReleases: '全部版本与更新说明',
    guide: '安装指南',
    guideHref: '/docs/getting-started',
    source: '在 GitHub 上查看',
    note: '免费、开源。macOS 版首次打开时，请在「访达」里右键点按应用并选择「打开」。Android 与 Linux 版目前可按安装指南自行构建。',
    noteNoRelease: '安装包正在准备中，目前可以按安装指南从源码构建。免费、开源。'
  },
  family: {
    title: '知系 · Keep Suite',
    desc: 'KeepWise 是知系的一员。三款应用风格一致、各管一件事，数据都只留在你自己手里。',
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
    tagline: 'A private wealth ledger for you and your family',
    subtitle:
      'Net worth, investment returns, spending and your path to financial independence — together in one calm app. Your ledger stays on your own computer. No sign-up, no uploads, no product pitches.',
    primaryCta: 'Get KeepWise',
    secondaryCta: 'See what it does',
    platforms: ['Windows', 'macOS', 'Linux', 'Android'],
    image: '/screenshots/keepwise-desktop-light.webp',
    imageAlt: 'KeepWise desktop wealth overview',
    mobileImage: '/screenshots/keepwise-mobile-light.webp',
    mobileImageAlt: 'KeepWise on Android'
  },
  features: {
    badge: 'Features',
    title: 'Ten minutes a month to see your whole financial picture',
    desc: 'Stop maintaining a spreadsheet that keeps getting messier. Add an entry or import a statement, and KeepWise turns the numbers into something you can read at a glance.',
    items: [
      {
        id: 'overview',
        eyebrow: 'Wealth overview',
        title: 'How much do you actually have? See it instantly.',
        desc: 'Net worth, total assets, investable assets and liabilities — and whether they went up or down since last month — right on the first screen.',
        points: [
          'Look back over the last quarter, this year, or all time',
          'Allocation and debt ratio calculated for you',
          'Filter by investments, cash, property or liabilities'
        ],
        image: '/screenshots/feature-overview.webp',
        alt: 'Net worth, total assets, investable assets and liabilities cards',
        layout: 'wide',
        frame: 'window'
      },
      {
        id: 'sankey',
        eyebrow: 'Asset structure',
        title: 'Where your money lives, in one picture',
        desc: 'How much sits in cash, property and investments, and what remains once debt is subtracted — drawn as a single flow chart that beats any table.',
        points: ['Amount and share of every asset class', 'See exactly how debt affects net worth', 'Easy to walk your family through'],
        image: '/screenshots/feature-sankey.webp',
        alt: 'Flow chart of cash, property and investments into total assets, net worth and liabilities',
        layout: 'split',
        frame: 'window'
      },
      {
        id: 'mobile',
        eyebrow: 'On your phone',
        title: 'Returns, FIRE progress and spending in your pocket',
        desc: 'The Android app puts the essentials up front: log this month’s returns, update an asset valuation, then check your annualized return and how far you are from financial independence.',
        points: [
          'One tap to update returns or asset values',
          'Annualized return and period growth at a glance',
          'FIRE progress, yearly income and spending',
          'Encrypted sync between desktop and phone'
        ],
        image: '/screenshots/keepwise-mobile-light.webp',
        alt: 'KeepWise Android home with wealth, returns, FIRE, income and spending',
        layout: 'split',
        frame: 'phone'
      }
    ],
    moreTitle: 'And also',
    more: [
      { icon: 'chart', title: 'Return vs. benchmark', desc: 'Your real annualized return, side by side with the index you pick.' },
      { icon: 'flame', title: 'FIRE progress', desc: 'Estimates how far along you are, based on investable assets and yearly spending.' },
      { icon: 'wallet', title: 'Income & spending', desc: 'Transfers between your own accounts are filtered out, so you see real spending.' },
      {
        icon: 'file',
        title: 'Statement import, no duplicates',
        desc: 'Imports YouZhiYouXing exports and China Merchants Bank statements. Re-importing never double-counts.'
      },
      { icon: 'sliders', title: 'Rules that learn', desc: 'Set a rule for a merchant once and future statements sort themselves.' },
      { icon: 'eyeOff', title: 'Hide amounts in one tap', desc: 'At work, on the train or sharing your screen — mask every number instantly.' }
    ]
  },
  privacy: {
    badge: 'Privacy',
    title: 'Your ledger stays with you',
    desc: 'Financial data is about as personal as it gets. KeepWise has never had a server or an account system.',
    items: [
      { icon: 'folder', title: 'Stored on your device', desc: 'Your whole ledger is one local file. Carry it on a USB stick or back it up however you like.' },
      { icon: 'lock', title: 'Encrypted before sync', desc: 'When syncing devices, data is encrypted on your device first. The cloud only ever sees ciphertext.' },
      { icon: 'shield', title: 'No sign-up', desc: 'No account, no ads, no investment recommendations. Just open it and go.' },
      { icon: 'git', title: 'Fully open source', desc: 'All the code is on GitHub. Anyone can check how numbers are calculated and where data goes.' }
    ],
    linkText: 'Technical details on sync and privacy',
    linkHref: '/en/docs/sync-and-privacy'
  },
  getApp: {
    title: 'Start tracking your wealth with KeepWise',
    desc: 'On Windows it is a single portable file — drop it in any folder and run. The Mac version runs natively on both Apple silicon and Intel.',
    downloadWin: 'Download for Windows',
    downloadWinSub: 'Windows 10 / 11 · portable',
    downloadMac: 'Download for macOS',
    downloadMacSub: 'macOS 11+ · Apple silicon & Intel',
    allReleases: 'All releases & notes',
    guide: 'Installation guide',
    guideHref: '/en/docs/getting-started',
    source: 'View on GitHub',
    note: 'Free and open source. On first launch on macOS, right-click the app in Finder and choose Open. Android and Linux builds can be made by following the guide.',
    noteNoRelease: 'Installers are on the way. For now, follow the installation guide to build from source. Free and open source.'
  },
  family: {
    title: 'The Keep Suite',
    desc: 'KeepWise is part of the Keep Suite: three apps with one look, each doing one job, all keeping your data in your hands.',
    currentLabel: 'You are here',
    visit: 'Take a look'
  }
}
