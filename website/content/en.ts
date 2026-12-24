import type { SiteContent } from '@keep-suite/site/theme'

export const en: SiteContent = {
  hero: {
    title: 'Know what you have.',
    tagline: 'A household wealth journal, written for yourself',
    lead: 'Net worth, investment returns, spending and financial independence in one quiet desktop app. Drop in a statement, let it do the arithmetic, and keep the ledger on your own computer.',
    release: 'A new look, and quick entry from every page',
    shot: 'wealth',
    alt: 'KeepWise wealth overview with net worth, assets, liabilities and an asset flow diagram',
  },
  facts: [
    { value: '5', label: 'statement formats, imported twice but counted once' },
    { value: '5', label: 'kinds of share poster, amounts hidden by default' },
    { value: '0', label: 'accounts to create; the ledger is one file on your computer' },
    { value: '10 months', label: 'of my own use and steady change, since February 2026' },
  ],
  shift: {
    title: 'A spreadsheet keeps numbers. It doesn’t answer questions.',
    rows: [
      { before: 'Funds, bank accounts and a mortgage live in different places and get added up again every time', after: 'The first page is your net worth, with liabilities already taken off' },
      { before: 'You added money mid-year, so nobody can say what the account actually earned', after: 'Returns with deposits and withdrawals taken out, next to an index' },
      { before: 'One purchase shows up in two statements, and its refund is yet another line', after: 'Duplicates merge across formats and refunds cancel the original purchase' },
      { before: 'You’d like to talk about this year’s returns without showing the amounts', after: 'Posters show percentages only, unless you decide otherwise' },
    ],
  },
  features: {
    title: 'Every page answers one question',
    lead: 'No bookkeeping method to learn and no formulas to maintain. Turn to the page you need.',
    items: [
      {
        id: 'returns',
        eyebrow: 'Investment returns',
        title: 'How much did I really make?',
        text: 'Money you added or withdrew is taken out, so what remains is the return itself. Look at the whole portfolio or one account, and lay an index over it to see whether the year’s effort paid off.',
        points: ['Period return, annualised return, net growth and maximum drawdown', 'Compare with CSI 300, S&P 500, Hang Seng and others', 'From the last three months to since inception'],
        shot: 'returns',
        alt: 'Returns page with period return, annualised return and a cumulative curve against an index',
      },
      {
        id: 'consumption',
        eyebrow: 'Spending',
        title: 'Where did the money go?',
        text: 'Messy merchant names settle into clear categories, and branches of one shop become one row. Correct a category once and the next import remembers it.',
        points: ['Imports China Merchants Bank card emails and PDFs, bank statements and Youzhiyouxing sheets', 'Card PDFs and email statements de-duplicate each other; refunds cancel out', 'Transfers between your own accounts are not spending'],
        shot: 'consumption',
        alt: 'Spending page with month, category and merchant filters above trend and category charts',
      },
      {
        id: 'fire',
        eyebrow: 'Financial independence',
        title: 'How far is it to FIRE?',
        text: 'It uses your own budget and withdrawal rate. If there is still a mortgage to pay, switch on “deduct liabilities” for a more honest number.',
        points: ['Progress, years covered, target assets and the gap', 'Budget and actual spending side by side, month by month', 'Investable assets can exclude everything you owe'],
        shot: 'fire',
        alt: 'FIRE page with progress, years covered, target assets and a monthly budget review',
      },
      {
        id: 'poster',
        eyebrow: 'Share posters',
        title: 'Share the return, not the balance',
        text: 'Returns, net worth, allocation, the year in review and FIRE progress each become a paper-like poster. By default it holds only percentages and curves; account names and transactions never appear.',
        points: ['Hidden, order of magnitude or full amounts', 'Paper light and night dark finishes', 'Drawn on your computer; copying or saving never touches the network'],
        shot: 'poster',
        alt: 'A returns poster showing only the percentage and an index comparison, with amounts hidden',
        frame: 'poster',
      },
    ],
    more: [
      { icon: 'wallet', title: 'Quick entry that double-checks', text: 'It shows the account’s current total and spells out large amounts, so an extra zero stands out.' },
      { icon: 'file', title: 'Ready for the AI you trust', text: 'Export assets, returns and spending as one Markdown snapshot and decide who gets to read it.' },
      { icon: 'eyeOff', title: 'Hide amounts in one click', text: 'Sharing your screen? Every figure in the app is masked at once.' },
      { icon: 'sliders', title: 'Rules you can edit', text: 'Merchant categories, transfer allow-lists and exclusions are yours to change and export.' },
      { icon: 'cloud', title: 'One ledger on several devices', text: 'Sync through your own Tencent Cloud bucket, encrypted before it leaves the computer.' },
      { icon: 'download', title: 'Updates itself', text: 'It checks the signature, replaces itself in place and leaves the ledger alone.' },
    ],
  },
  news: {
    title: 'Recently improved',
    lead: 'Each of these started as something that got in the way of real bookkeeping.',
    items: [
      { version: 'v0.6.0', title: 'The shared suite shell', text: 'Sidebar, page covers and type now match KeepPace and KeepFlow. Quick entry works from any page, and filters always sit at the top right.' },
      { version: 'v0.5.1', title: 'One shop, one row', text: 'Branch numbers after a merchant’s name are merged, so the ranking finally shows who gets the money.' },
      { version: 'v0.5.0', title: 'Credit card PDFs', text: 'De-duplicated against email statements, with refunds matched to the original purchase. Uncertain matches wait for your confirmation.' },
    ],
  },
  story: {
    title: 'My story',
    quote: 'The first commit says “billing analysis project”. It began with where the money goes, and has grown with what I needed ever since.',
    more: 'Read the whole story',
    moments: [
      { date: 'February 2026', title: 'Statements first, then everything else', text: 'Within two weeks it had investment returns, wealth curves, budgets and FIRE. Then the whole thing moved from a Python web page to the desktop.' },
      { date: 'Spring', title: 'Using it, and writing down what to fix', text: 'Large amounts were easy to mistype. Sync stalled on a weak network. Each annoyance became a line on my list.' },
      { date: 'December', title: 'Part of a suite', text: 'It now shares its paper interface and encrypted sync with KeepPace and KeepFlow. Wanting to share returns without amounts led to the posters.' },
    ],
  },
  privacy: {
    title: 'What you own is your business',
    lead: 'KeepWise has no server and recommends no financial products.',
    items: [
      { icon: 'folder', title: 'The ledger stays local', text: 'Everything is one SQLite file you can copy, back up or take with you.' },
      { icon: 'lock', title: 'Encrypted, then uploaded', text: 'With sync on, the cloud only ever holds ciphertext. The key stays on your devices.' },
      { icon: 'git', title: 'Open to inspection', text: 'Which files it reads and what it connects to is all on GitHub.' },
    ],
    more: 'How sync and privacy work',
    href: '/docs/sync-and-privacy',
  },
  download: { title: 'Put your accounts in order today', lead: 'Download one file and open it. Add your first account, or drop in a statement you have at hand.' },
}
