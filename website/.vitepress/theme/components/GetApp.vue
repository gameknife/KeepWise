<template>
  <section id="download" class="get-app">
    <div class="container">
      <div class="cta-card ks-card">
        <img class="cta-icon" :src="withBase(`/brand/appicon_${meta.appId}.png`)" alt="" />
        <h2 class="cta-title">{{ t.title }}</h2>
        <p class="cta-desc">{{ t.desc }}</p>

        <div class="cta-actions">
          <a v-if="meta.hasRelease" :href="meta.releasesUrl" target="_blank" rel="noreferrer" class="btn btn-primary">
            {{ t.download }}
          </a>
          <a :href="withBase(t.guideHref)" class="btn" :class="meta.hasRelease ? 'btn-secondary' : 'btn-primary'">
            {{ t.guide }}
          </a>
          <a :href="meta.repoUrl" target="_blank" rel="noreferrer" class="btn btn-secondary">
            {{ t.source }}
          </a>
        </div>

        <ul class="cta-platforms">
          <li v-for="p in t.platforms" :key="p">{{ p }}</li>
        </ul>
        <p class="cta-note">{{ meta.hasRelease ? t.note : t.noteNoRelease }}</p>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { zhCN, enUS } from '../i18n'

const { lang } = useData()
const isEn = computed(() => lang.value === 'en-US')
const t = computed(() => (isEn.value ? enUS.getApp : zhCN.getApp))
const meta = computed(() => (isEn.value ? enUS.meta : zhCN.meta))
</script>

<style scoped>
.get-app {
  padding: 72px 24px;
}

.container {
  max-width: 880px;
  margin: 0 auto;
}

.cta-card {
  text-align: center;
  padding: 56px 40px 44px;
  background:
    radial-gradient(circle at 50% 0%, var(--ks-radial-color) 0%, transparent 60%),
    var(--ks-card-bg);
}

.cta-icon {
  width: 76px;
  height: 76px;
  border-radius: 18px;
  box-shadow: 0 14px 30px -12px rgba(15, 23, 42, 0.35);
  margin: 0 auto 22px;
  display: block;
}

.cta-title {
  font-size: clamp(1.7rem, 2.8vw, 2.2rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--ks-highlight);
  margin: 0 0 12px;
  border: none;
  padding: 0;
}

.cta-desc {
  font-size: 1.02rem;
  line-height: 1.8;
  color: var(--vp-c-text-2);
  max-width: 560px;
  margin: 0 auto 28px;
}

.cta-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  margin-bottom: 24px;
}

.btn {
  display: inline-flex;
  align-items: center;
  padding: 12px 22px;
  border-radius: 11px;
  font-size: 0.95rem;
  font-weight: 600;
  text-decoration: none !important;
  transition: transform 0.2s ease, filter 0.2s ease, border-color 0.2s ease;
}

.btn-primary {
  background: var(--ks-cta-bg);
  color: var(--ks-cta-text) !important;
  box-shadow: var(--ks-cta-shadow);
}

.btn-primary:hover {
  filter: brightness(1.06);
  transform: translateY(-1px);
}

.btn-secondary {
  background: var(--vp-c-bg-elv);
  color: var(--vp-c-text-1) !important;
  border: 1px solid var(--vp-c-border);
}

.btn-secondary:hover {
  border-color: var(--ks-accent-border);
  color: var(--ks-accent-strong) !important;
  transform: translateY(-1px);
}

.cta-platforms {
  list-style: none;
  padding: 0;
  margin: 0 0 10px;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}

.cta-platforms li {
  font-size: 0.8rem;
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg-alt);
  border: 1px solid var(--vp-c-border);
  border-radius: 999px;
  padding: 4px 12px;
}

.cta-note {
  font-size: 0.84rem;
  color: var(--vp-c-text-3);
  margin: 12px 0 0;
}
</style>
