---
title: My story
description: How KeepWise grew from a statement-analysis project into the wealth journal its author relies on.
pageClass: ks-reading
sidebar: false
aside: false
prev: false
next: false
---

# The ledger I wrote for myself

The first commit in this repository is dated 11 February 2026. Its message reads “initialize billing analysis project”. It did one thing then: read statements and answer where the money goes.

One question became several. Once I could see spending, I wanted to know whether my investments had made anything. Once I had returns, I wanted to see everything I own minus everything I owe. By 23 February it had investment returns, wealth curves, budgets and an estimate of financial independence.

<Shot name="wealth" alt="The KeepWise wealth overview" />

The first version was a web page written in Python. As it grew I decided it should be a proper desktop app. The move began on 24 February, with the calculations rewritten in Rust. Every core figure has a stored baseline, and a release cannot go out if the numbers stop matching. A ledger may be plain, but it may not be wrong.

## I file my own requests

The repository has a file called `CEO_REQ.md`, where I get to be my own boss. When something feels awkward, I write it down, and move it to “done” when it is. Reading it now, they are all small things. Two of them, translated:

> After choosing an account in quick entry, show its current total so it can be double-checked. And when an amount goes over 100,000, spell it out next to the field.

> On a weak network the app stalls every so often, probably because of sync. Sync should run in the background.

One extra zero makes a whole wealth curve jump, so entry needs a second pair of eyes. A bad connection should not freeze the window, so sync belongs out of the way. None of this would make a product roadmap, but every line came from actually using it.

Over spring and summer the curves learned to sit beside an index, and every range picker gained “last three months” and “last six months”. In July I stopped to reorganise the code from top to bottom, so that it could keep growing.

<Shot name="returns" alt="KeepWise returns next to an index" />

## Sharing without showing

In December I brought the apps I use into one family, the Keep Suite. KeepWise took on the paper look and now shares its interface and encrypted sync with KeepPace and KeepFlow, so I can carry on from another computer.

Another small thing dates from then. I wanted to share this year’s returns, but every screenshot was full of amounts. So there are posters: percentages and curves by default, and I choose each time whether an amount appears.

<Shot name="poster" alt="A returns poster with percentages and no amounts" frame="poster" />

The latest big change came from credit card statements. With both the bank’s PDFs and its emails imported, one purchase became two, and refunds sat on their own. Now they de-duplicate each other and refunds cancel the purchase they belong to. With branches of the same shop merged, the spending ranking became useful at last.

## Where it is now

KeepWise has no growth target. It has to satisfy one user: me. I keep using it, so problems don’t stay hidden for long, and new needs keep turning up.

If you would like a ledger of your own, please take it. If something feels awkward, tell me on [GitHub](https://github.com/gameknife/KeepWise/issues). That is how it has grown so far.
