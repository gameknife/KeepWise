<template>
  <section id="ecosystem" class="ecosystem-section">
    <div class="container">
      <div class="section-header">
        <span class="ks-badge">{{ t.badge }}</span>
        <h2 class="section-title">
          <span class="ks-gradient-text">{{ t.title }}</span>
        </h2>
        <p class="section-desc">
          {{ t.desc }}
        </p>
      </div>

      <!-- Tech stack grid -->
      <div class="tech-grid">
        <div v-for="(group, idx) in t.groups" :key="idx" class="tech-card ks-card">
          <div class="tech-category">{{ group.category }}</div>
          <div class="tech-items">
            <div v-for="(item, iIdx) in group.items" :key="iIdx" class="tech-tag">
              <span class="tech-name">{{ item.name }}</span>
              <span class="tech-role">{{ item.role }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Keep Suite Family cross-links -->
      <div class="family-block ks-card">
        <div class="family-header">
          <h3 class="family-title">{{ t.familyTitle }}</h3>
          <p class="family-desc">{{ t.familyDesc }}</p>
        </div>

        <div class="family-grid">
          <div
            v-for="member in suiteFamily"
            :key="member.id"
            class="family-item"
            :class="{ current: member.id === meta.appId }"
          >
            <div class="family-item-top">
              <span class="family-dot" :style="{ background: member.color }"></span>
              <span class="family-name">{{ isEn ? member.enTitle : member.zhTitle }}</span>
              <span v-if="member.id === meta.appId" class="current-pill">{{ t.currentLabel }}</span>
            </div>
            <p class="family-item-desc">{{ isEn ? member.enDesc : member.zhDesc }}</p>
            <div class="family-links">
              <a v-if="member.siteUrl" :href="member.siteUrl" target="_blank" rel="noreferrer" class="family-link">
                {{ t.visitSite }} →
              </a>
              <a :href="member.repoUrl" target="_blank" rel="noreferrer" class="family-link secondary">
                {{ t.visitRepo }}
              </a>
            </div>
          </div>
        </div>
      </div>

      <!-- License & GitHub CTA banner -->
      <div class="license-banner ks-card">
        <div class="license-info">
          <div class="license-title">{{ t.licenseTitle }}</div>
          <div class="license-desc">{{ t.licenseDesc }}</div>
        </div>
        <div class="license-actions">
          <a :href="meta.repoUrl" target="_blank" rel="noreferrer" class="gh-star-btn">
            <svg class="star-icon" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 .587l3.668 7.431 8.2 1.192-5.934 5.784 1.399 8.16-7.333-3.856-7.333 3.856 1.399-8.16-5.934-5.784 8.2-1.192zm0 5.702l-2.232 4.523-4.991.725 3.612 3.521-.852 4.966 4.463-2.347 4.463 2.347-.852-4.966 3.612-3.521-4.991-.725z"/>
            </svg>
            {{ t.starBtn }}
          </a>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import { zhCN, enUS } from '../i18n'

const { lang } = useData()
const isEn = computed(() => lang.value === 'en-US')
const t = computed(() => (isEn.value ? enUS.ecosystem : zhCN.ecosystem))
const meta = computed(() => (isEn.value ? enUS.meta : zhCN.meta))

const suiteFamily = [
  {
    id: 'keepdesk',
    color: '#4f46e5',
    zhTitle: '知序 · KeepDesk',
    enTitle: 'KeepDesk',
    zhDesc: '零侧栏一屏个人工作台（项目 / 服务 / 行情 / 资讯）· 极光蓝调 · 纯桌面',
    enDesc: 'Zero-sidebar bento desktop hub for projects, services, markets & RSS · Cobalt',
    siteUrl: 'https://gameknife.github.io/KeepDesk/',
    repoUrl: 'https://github.com/gameknife/KeepDesk'
  },
  {
    id: 'keepwise',
    color: '#0d9488',
    zhTitle: '知衡 · KeepWise',
    enTitle: 'KeepWise',
    zhDesc: '本地优先个人资产与财富管理（账单导入 / 收益 / FIRE）· 翡翠私行 · 桌面 + Android',
    enDesc: 'Local-first personal wealth & asset management with Rust analytics · Emerald',
    siteUrl: 'https://gameknife.github.io/KeepWise/',
    repoUrl: 'https://github.com/gameknife/KeepWise'
  },
  {
    id: 'keeppace',
    color: '#4d8d60',
    zhTitle: '知律 · KeepPace',
    enTitle: 'KeepPace',
    zhDesc: '个人健康手记（Fitbit / Google Health / GPS 轨迹 / 睡眠）· 森系苔绿 · 桌面 + Android',
    enDesc: 'Calm personal health journal for Fitbit / Google Health & offline GPS · Sage',
    siteUrl: 'https://gameknife.github.io/KeepPace/',
    repoUrl: 'https://github.com/gameknife/KeepPace'
  },
  {
    id: 'suitekit',
    color: '#b45309',
    zhTitle: 'Keep Suite Kit',
    enTitle: 'Keep Suite Kit',
    zhDesc: '跨四仓共享品牌固化资产、Design Tokens、UI 组件与 COS 加密同步 Crates',
    enDesc: 'Shared baked brand assets, Design Tokens, UI primitives & COS sync crates',
    siteUrl: '',
    repoUrl: 'https://github.com/gameknife/keep-suite-kit'
  }
]
</script>

<style scoped>
.ecosystem-section {
  padding: 96px 24px;
}

.container {
  max-width: 1120px;
  margin: 0 auto;
}

.section-header {
  text-align: center;
  margin-bottom: 52px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.section-header .ks-badge {
  margin-bottom: 18px;
}

.section-title {
  font-size: clamp(1.9rem, 3.5vw, 2.7rem);
  font-weight: 800;
  line-height: 1.25;
  margin: 0 0 18px;
  letter-spacing: -0.02em;
}

.section-desc {
  font-size: 1.06rem;
  color: var(--vp-c-text-2);
  max-width: 720px;
  margin: 0 auto;
  line-height: 1.78;
}

.tech-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
  margin-bottom: 28px;
}

.tech-card {
  padding: 24px;
}

.tech-category {
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--ks-accent-strong);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 16px;
  border-bottom: 1px solid var(--vp-c-border);
  padding-bottom: 10px;
}

.tech-items {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.tech-tag {
  display: flex;
  flex-direction: column;
  padding: 10px 12px;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-border);
  border-radius: 8px;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.tech-tag:hover {
  border-color: var(--ks-accent-border);
  background: var(--vp-c-bg-elv);
}

.tech-name {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--ks-highlight);
}

.tech-role {
  font-size: 0.76rem;
  color: var(--vp-c-text-3);
  margin-top: 3px;
  line-height: 1.45;
}

.family-block {
  padding: 28px;
  margin-bottom: 24px;
}

.family-header {
  margin-bottom: 20px;
}

.family-title {
  font-size: 1.2rem;
  font-weight: 700;
  color: var(--ks-highlight);
  margin: 0 0 6px;
}

.family-desc {
  font-size: 0.92rem;
  color: var(--vp-c-text-2);
  margin: 0;
}

.family-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
}

.family-item {
  padding: 16px;
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-border);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.family-item.current {
  border-color: var(--ks-accent-border);
  background: var(--ks-accent-soft);
}

.family-item-top {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.family-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  flex-shrink: 0;
}

.family-name {
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--ks-highlight);
}

.current-pill {
  font-size: 0.68rem;
  font-weight: 600;
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--vp-c-bg-alt);
  color: var(--ks-accent-strong);
  border: 1px solid var(--ks-accent-border);
  margin-left: auto;
}

.family-item-desc {
  font-size: 0.8rem;
  color: var(--vp-c-text-2);
  line-height: 1.5;
  margin: 0;
  flex-grow: 1;
}

.family-links {
  display: flex;
  gap: 12px;
  padding-top: 6px;
}

.family-link {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--ks-accent-strong);
  text-decoration: none !important;
}

.family-link.secondary {
  color: var(--vp-c-text-3);
}

.family-link:hover {
  text-decoration: underline !important;
}

.license-banner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px 28px;
  background: var(--vp-c-bg-soft);
  flex-wrap: wrap;
  gap: 18px;
}

.license-title {
  font-size: 1.08rem;
  font-weight: 700;
  color: var(--ks-highlight);
  margin-bottom: 4px;
}

.license-desc {
  font-size: 0.9rem;
  color: var(--vp-c-text-2);
}

.gh-star-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: var(--ks-cta-bg);
  border-radius: 10px;
  color: var(--ks-cta-text) !important;
  font-size: 0.9rem;
  font-weight: 600;
  text-decoration: none !important;
  box-shadow: var(--ks-cta-shadow);
  transition: filter 0.2s ease, transform 0.2s ease;
}

.gh-star-btn:hover {
  filter: brightness(1.06);
  transform: translateY(-1px);
}

.star-icon {
  width: 16px;
  height: 16px;
}

@media (max-width: 960px) {
  .family-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .tech-grid,
  .tech-items {
    grid-template-columns: 1fr;
  }
  .family-grid {
    grid-template-columns: 1fr;
  }
  .license-banner {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
