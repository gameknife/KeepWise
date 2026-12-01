<template>
  <section class="hero-container ks-grid-bg">
    <div class="ks-radial-glow glow-left"></div>
    <div class="ks-radial-glow ks-radial-glow-2 glow-right"></div>

    <div class="hero-wrapper">
      <div class="hero-split">
        <!-- Left column: identity, headline, CTA -->
        <div class="hero-left">
          <span class="ks-badge hero-badge">{{ t.badge }}</span>

          <h1 class="hero-title">
            <span class="hero-title-main">{{ t.title1 }}</span><br />
            <span class="hero-title-sub">{{ t.title2 }}</span>
          </h1>

          <p class="hero-subtitle">
            {{ t.subtitle }}
          </p>

          <div class="hero-actions">
            <a :href="isEn ? withBase('/en/#quickstart') : withBase('/#quickstart')" class="btn btn-primary">
              <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="4 17 10 11 4 5"></polyline>
                <line x1="12" y1="19" x2="20" y2="19"></line>
              </svg>
              {{ t.quickstart }}
            </a>
            <a :href="meta.repoUrl" target="_blank" rel="noreferrer" class="btn btn-secondary">
              <svg class="btn-icon" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
              </svg>
              {{ t.github }}
            </a>
            <a :href="isEn ? withBase('/en/docs/') : withBase('/docs/')" class="btn btn-tertiary">
              {{ t.docs }}
            </a>
          </div>

          <div class="platform-pills">
            <span v-for="(tag, idx) in t.platformTags" :key="idx" class="platform-pill">
              {{ tag }}
            </span>
          </div>
        </div>

        <!-- Right column: interactive app preview viewport -->
        <div class="hero-right">
          <div class="viewport-card ks-card">
            <div class="viewport-header">
              <div class="window-controls">
                <span class="dot"></span>
                <span class="dot"></span>
                <span class="dot dot-accent"></span>
                <span class="window-title">{{ activeScene.title }}</span>
              </div>
              <div class="hud-status">
                <span v-for="(tag, hIdx) in activeScene.hud" :key="hIdx" class="hud-tag">
                  <span v-if="hIdx === 0" class="pulse-indicator"></span>
                  {{ tag }}
                </span>
              </div>
            </div>

            <!-- Desktop screenshot presentation -->
            <div v-if="activeScene.frame === 'desktop'" class="viewport-screen desktop-screen">
              <img
                :src="withBase(activeScene.image)"
                :alt="activeScene.title"
                class="viewport-img"
                loading="eager"
              />
              <div class="viewport-overlay">
                <div class="overlay-info">
                  <div class="scene-name">{{ activeScene.name }}</div>
                  <div class="scene-desc">{{ activeScene.desc }}</div>
                </div>
              </div>
            </div>

            <!-- Mobile screenshot presentation inside sleek phone frame -->
            <div v-else class="viewport-screen mobile-stage">
              <div class="mobile-stage-inner">
                <div class="phone-frame">
                  <img
                    :src="withBase(activeScene.image)"
                    :alt="activeScene.title"
                    class="phone-img"
                    loading="eager"
                  />
                </div>
                <div class="mobile-notes">
                  <div class="mobile-notes-title">{{ activeScene.name }}</div>
                  <p class="mobile-notes-desc">{{ activeScene.desc }}</p>
                  <ul v-if="activeScene.highlights" class="mobile-points">
                    <li v-for="(pt, pIdx) in activeScene.highlights" :key="pIdx">
                      <span class="mobile-dot"></span>
                      <span>{{ pt }}</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            <div class="viewport-tabs" :style="{ gridTemplateColumns: `repeat(${t.scenes.length}, 1fr)` }">
              <button
                v-for="(scene, idx) in t.scenes"
                :key="idx"
                type="button"
                class="tab-btn"
                :class="{ active: currentSceneIndex === idx }"
                @click="currentSceneIndex = idx"
              >
                <span class="tab-index">0{{ idx + 1 }}</span>
                <span class="tab-label">{{ scene.name }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <a :href="isEn ? withBase('/en/#features') : withBase('/#features')" class="scroll-hint">
        <span class="scroll-text">{{ t.scrollHint }}</span>
        <svg class="scroll-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M7 13l5 5 5-5M7 6l5 5 5-5" />
        </svg>
      </a>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { zhCN, enUS } from '../i18n'

const { lang } = useData()
const isEn = computed(() => lang.value === 'en-US')
const t = computed(() => (isEn.value ? enUS.hero : zhCN.hero))
const meta = computed(() => (isEn.value ? enUS.meta : zhCN.meta))

const currentSceneIndex = ref(0)
const activeScene = computed(() => t.value.scenes[currentSceneIndex.value] || t.value.scenes[0])
</script>

<style scoped>
.hero-container {
  position: relative;
  width: 100%;
  min-height: calc(100vh - var(--vp-nav-height, 64px));
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 24px 32px 20px;
  box-sizing: border-box;
  overflow: hidden;
}

.glow-left {
  top: 6%;
  left: -120px;
}

.glow-right {
  bottom: 4%;
  right: -120px;
}

.hero-wrapper {
  max-width: 1280px;
  width: 100%;
  min-height: calc(100vh - var(--vp-nav-height, 64px) - 44px);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: relative;
  z-index: 1;
}

.hero-split {
  display: grid;
  grid-template-columns: 0.96fr 1.04fr;
  gap: 40px;
  align-items: center;
  flex-grow: 1;
  padding: 20px 0;
}

.hero-left {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
}

.hero-badge {
  margin-bottom: 18px;
}

.hero-title {
  font-size: clamp(2rem, 3.3vw, 3.15rem);
  font-weight: 800;
  line-height: 1.18;
  letter-spacing: -0.03em;
  margin: 0 0 20px;
}

.hero-title-main {
  color: var(--ks-highlight);
  display: inline-block;
}

.hero-title-sub {
  display: inline-block;
  margin-top: 6px;
  background: linear-gradient(135deg, var(--ks-accent) 0%, var(--ks-accent-2) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.hero-subtitle {
  font-size: clamp(0.96rem, 1.25vw, 1.1rem);
  color: var(--vp-c-text-2);
  line-height: 1.72;
  margin: 0 0 28px;
  max-width: 560px;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  margin-bottom: 24px;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 11px 20px;
  border-radius: 10px;
  font-size: 0.92rem;
  font-weight: 600;
  text-decoration: none !important;
  transition: all 0.2s ease;
}

.btn-icon {
  width: 16px;
  height: 16px;
}

.btn-primary {
  background: var(--ks-cta-bg);
  color: var(--ks-cta-text) !important;
  border: 1px solid transparent;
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
  background: var(--vp-c-bg-soft);
  border-color: var(--ks-accent-border);
  color: var(--ks-accent-strong) !important;
  transform: translateY(-1px);
}

.btn-tertiary {
  background: transparent;
  color: var(--vp-c-text-2) !important;
  border: 1px solid transparent;
  padding-left: 10px;
  padding-right: 10px;
}

.btn-tertiary:hover {
  color: var(--ks-accent-strong) !important;
}

.platform-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.platform-pill {
  font-size: 0.76rem;
  font-weight: 500;
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg-alt);
  border: 1px solid var(--vp-c-border);
  border-radius: 999px;
  padding: 4px 11px;
}

.hero-right {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
}

.viewport-card {
  width: 100%;
  max-width: 640px;
  box-shadow: 0 22px 54px -20px rgba(0, 0, 0, 0.28);
  border-radius: 14px;
}

.viewport-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 14px;
  background: var(--vp-c-bg-soft);
  border-bottom: 1px solid var(--vp-c-border);
  flex-wrap: wrap;
}

.window-controls {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--vp-c-border);
  flex-shrink: 0;
}

.dot-accent {
  background: var(--ks-accent);
}

.window-title {
  font-size: 0.74rem;
  color: var(--vp-c-text-3);
  font-family: var(--ks-mono);
  margin-left: 6px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.hud-status {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.hud-tag {
  font-size: 0.69rem;
  font-family: var(--ks-mono);
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg-alt);
  border: 1px solid var(--vp-c-border);
  padding: 2px 7px;
  border-radius: 5px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.pulse-indicator {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--ks-accent);
  box-shadow: 0 0 6px var(--ks-accent);
}

.viewport-screen {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 10;
  background: var(--vp-c-bg-alt);
  overflow: hidden;
}

.viewport-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top center;
  display: block;
}

.viewport-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 28px 16px 12px;
  background: linear-gradient(to top, rgba(10, 14, 12, 0.84) 0%, rgba(10, 14, 12, 0.42) 55%, transparent 100%);
  text-align: left;
}

.scene-name {
  font-size: 0.94rem;
  font-weight: 700;
  color: #ffffff;
}

.scene-desc {
  font-size: 0.78rem;
  color: rgba(255, 255, 255, 0.86);
  margin-top: 2px;
}

/* Mobile stage inside viewport */
.mobile-stage {
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--vp-c-bg-soft) 0%, var(--vp-c-bg-alt) 100%);
  padding: 18px 22px;
  box-sizing: border-box;
}

.mobile-stage-inner {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 22px;
  align-items: center;
  width: 100%;
  height: 100%;
}

.phone-frame {
  height: 100%;
  max-height: 350px;
  aspect-ratio: 9 / 19.2;
  border-radius: 22px;
  padding: 5px;
  background: #141918;
  box-shadow: 0 16px 36px -10px rgba(0, 0, 0, 0.35);
  border: 1px solid rgba(255, 255, 255, 0.14);
  overflow: hidden;
}

.phone-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top center;
  border-radius: 17px;
  display: block;
}

.mobile-notes {
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.mobile-notes-title {
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--ks-highlight);
}

.mobile-notes-desc {
  font-size: 0.84rem;
  line-height: 1.6;
  color: var(--vp-c-text-2);
  margin: 0;
}

.mobile-points {
  list-style: none;
  padding: 0;
  margin: 4px 0 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mobile-points li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 0.8rem;
  line-height: 1.5;
  color: var(--vp-c-text-2);
}

.mobile-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--ks-accent);
  margin-top: 6px;
  flex-shrink: 0;
}

.viewport-tabs {
  display: grid;
  background: var(--vp-c-bg-soft);
  border-top: 1px solid var(--vp-c-border);
}

.tab-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 8px;
  background: transparent;
  border: none;
  border-right: 1px solid var(--vp-c-border);
  border-bottom: 2px solid transparent;
  color: var(--vp-c-text-3);
  cursor: pointer;
  font-size: 0.78rem;
  font-weight: 600;
  transition: all 0.2s ease;
}

.tab-btn:last-child {
  border-right: none;
}

.tab-btn:hover {
  color: var(--ks-highlight);
  background: var(--vp-c-bg-alt);
}

.tab-btn.active {
  color: var(--ks-accent-strong);
  background: var(--vp-c-bg-alt);
  border-bottom-color: var(--ks-accent);
}

.tab-index {
  font-family: var(--ks-mono);
  font-size: 0.7rem;
  opacity: 0.65;
}

.scroll-hint {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  color: var(--vp-c-text-3);
  text-decoration: none !important;
  margin-top: auto;
  padding: 8px 0 4px;
  transition: color 0.2s ease;
}

.scroll-hint:hover {
  color: var(--ks-accent-strong);
}

.scroll-text {
  font-size: 0.72rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  font-weight: 600;
}

.scroll-icon {
  width: 14px;
  height: 14px;
  animation: bounce 2s infinite;
}

@keyframes bounce {
  0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
  40% { transform: translateY(4px); }
  60% { transform: translateY(2px); }
}

@media (max-width: 1024px) {
  .hero-container {
    min-height: auto;
    padding: 28px 20px 20px;
  }
  .hero-wrapper {
    min-height: auto;
  }
  .hero-split {
    grid-template-columns: 1fr;
    gap: 28px;
  }
  .hero-left {
    align-items: center;
    text-align: center;
  }
  .hero-subtitle {
    max-width: 100%;
  }
  .hero-actions,
  .platform-pills {
    justify-content: center;
  }
}

@media (max-width: 640px) {
  .mobile-stage {
    aspect-ratio: auto;
    padding: 16px;
  }
  .mobile-stage-inner {
    grid-template-columns: 1fr;
    justify-items: center;
  }
  .phone-frame {
    height: 290px;
  }
  .mobile-notes {
    text-align: left;
  }
}
</style>
