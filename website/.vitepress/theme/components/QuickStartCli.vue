<template>
  <section id="quickstart" class="quickstart-section">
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

      <div class="cli-card ks-card">
        <div class="cli-header">
          <div class="cli-tabs">
            <button
              v-for="platform in t.platforms"
              :key="platform.id"
              type="button"
              class="platform-btn"
              :class="{ active: currentPlatformId === platform.id }"
              @click="currentPlatformId = platform.id"
            >
              <span class="platform-icon">{{ platform.icon }}</span>
              {{ platform.name }}
            </button>
          </div>

          <button type="button" class="copy-btn" @click="copyCommand">
            <svg v-if="!copied" class="copy-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
            </svg>
            <svg v-else class="copy-icon text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            <span>{{ copied ? t.copied : t.copyBtn }}</span>
          </button>
        </div>

        <div class="cli-body">
          <pre class="cli-pre"><code class="cli-code" v-html="activePlatform.html"></code></pre>
        </div>

        <div class="cli-footer">
          <div class="footer-tip">
            <span class="tip-dot"></span>
            <span>{{ t.footerTip }}</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useData } from 'vitepress'
import { zhCN, enUS } from '../i18n'

const { lang } = useData()
const isEn = computed(() => lang.value === 'en-US')
const t = computed(() => (isEn.value ? enUS.quickstart : zhCN.quickstart))

const currentPlatformId = ref(t.value.platforms[0]?.id || 'portable')
const copied = ref(false)

const activePlatform = computed(
  () => t.value.platforms.find((p) => p.id === currentPlatformId.value) || t.value.platforms[0]
)

const copyCommand = async () => {
  try {
    await navigator.clipboard.writeText(activePlatform.value.raw)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch (err) {
    console.error('Copy failed:', err)
  }
}
</script>

<style scoped>
.quickstart-section {
  padding: 96px 24px;
  background: var(--vp-c-bg-soft);
  border-top: 1px solid var(--vp-c-border);
}

.container {
  max-width: 1000px;
  margin: 0 auto;
}

.section-header {
  text-align: center;
  margin-bottom: 48px;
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

.cli-card {
  box-shadow: 0 18px 42px -18px rgba(0, 0, 0, 0.25);
}

.cli-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 16px;
  background: var(--vp-c-bg-alt);
  border-bottom: 1px solid var(--vp-c-border);
  flex-wrap: wrap;
  gap: 10px;
}

.cli-tabs {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.platform-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 7px;
  color: var(--vp-c-text-2);
  font-size: 0.82rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.platform-btn:hover {
  color: var(--ks-highlight);
}

.platform-btn.active {
  background: var(--ks-accent-soft);
  color: var(--ks-accent-strong);
  border-color: var(--ks-accent-border);
  font-weight: 600;
}

.copy-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 7px;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-border);
  color: var(--vp-c-text-2);
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.copy-btn:hover {
  border-color: var(--ks-accent-border);
  color: var(--ks-accent-strong);
}

.copy-icon {
  width: 14px;
  height: 14px;
}

.text-accent {
  color: var(--ks-accent);
}

.cli-body {
  padding: 24px;
  background: var(--ks-code-bg);
  color: var(--ks-code-text);
  overflow-x: auto;
}

.cli-pre {
  margin: 0;
  font-family: var(--ks-mono);
  font-size: 0.9rem;
  line-height: 1.72;
}

:deep(.c-comment) {
  color: var(--ks-code-comment);
  user-select: none;
}

:deep(.c-cmd) {
  color: var(--ks-code-cmd);
  font-weight: 600;
}

.cli-footer {
  padding: 13px 20px;
  background: var(--vp-c-bg-alt);
  border-top: 1px solid var(--vp-c-border);
}

.footer-tip {
  display: flex;
  align-items: center;
  gap: 9px;
  font-size: 0.82rem;
  color: var(--vp-c-text-2);
}

.tip-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--ks-accent);
  box-shadow: 0 0 6px var(--ks-accent);
  flex-shrink: 0;
}

@media (max-width: 700px) {
  .cli-header {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
