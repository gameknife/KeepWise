<template>
  <section id="showcase" class="showcase-section">
    <div class="container">
      <div class="section-header">
        <span class="ks-badge">{{ t.badge }}</span>
        <h2 class="section-title">
          <span class="ks-gradient-text">{{ t.title }}</span>
        </h2>
        <p class="section-desc">
          {{ t.desc }}
        </p>

        <!-- Keep Suite shared 4-palette swatch strip -->
        <div class="palette-strip">
          <div class="swatches">
            <span class="swatch-pill"><span class="swatch-dot" style="background: #4f46e5"></span>极光蓝调 Cobalt</span>
            <span class="swatch-pill"><span class="swatch-dot" style="background: #0d9488"></span>翡翠私行 Emerald</span>
            <span class="swatch-pill"><span class="swatch-dot" style="background: #4d8d60"></span>森系苔绿 Sage</span>
            <span class="swatch-pill"><span class="swatch-dot" style="background: #b45309"></span>晨曦暖金 Warm</span>
          </div>
          <span class="palette-note">{{ t.paletteNote }}</span>
        </div>

        <!-- Filter tabs -->
        <div class="category-tabs">
          <button
            v-for="cat in t.categories"
            :key="cat.id"
            type="button"
            class="cat-btn"
            :class="{ active: currentCategory === cat.id }"
            @click="currentCategory = cat.id"
          >
            {{ cat.name }}
            <span class="count-badge">{{ getCategoryCount(cat.id) }}</span>
          </button>
        </div>
      </div>

      <div class="showcase-grid">
        <div v-for="item in filteredCards" :key="item.id" class="project-card ks-card">
          <div class="card-top-bar">
            <span class="card-subtitle ks-mono">{{ item.subtitle }}</span>
            <span class="project-badge">{{ item.categoryName }}</span>
          </div>

          <div class="project-body">
            <h3 class="project-name">{{ item.name }}</h3>
            <p class="project-desc">{{ item.desc }}</p>

            <div class="project-tags">
              <span v-for="(tag, tIdx) in item.tags" :key="tIdx" class="tag-pill">
                {{ tag }}
              </span>
            </div>

            <div class="project-footer">
              <span class="meta-dot"></span>
              <span class="meta-text ks-mono">{{ item.meta }}</span>
            </div>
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
const t = computed(() => (isEn.value ? enUS.showcase : zhCN.showcase))

const currentCategory = ref('all')

const filteredCards = computed(() => {
  if (currentCategory.value === 'all') return t.value.cards
  return t.value.cards.filter((c) => c.category === currentCategory.value)
})

const getCategoryCount = (catId: string) => {
  if (catId === 'all') return t.value.cards.length
  return t.value.cards.filter((c) => c.category === catId).length
}
</script>

<style scoped>
.showcase-section {
  padding: 96px 24px;
  background: var(--vp-c-bg-soft);
  border-top: 1px solid var(--vp-c-border);
  border-bottom: 1px solid var(--vp-c-border);
}

.container {
  max-width: 1120px;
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
  margin: 0 auto 24px;
  line-height: 1.78;
}

.palette-strip {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  margin-bottom: 28px;
}

.swatches {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}

.swatch-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.76rem;
  font-weight: 500;
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg-alt);
  border: 1px solid var(--vp-c-border);
}

.swatch-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
}

.palette-note {
  font-size: 0.8rem;
  color: var(--vp-c-text-3);
}

.category-tabs {
  display: inline-flex;
  gap: 6px;
  padding: 4px;
  background: var(--vp-c-bg-alt);
  border: 1px solid var(--vp-c-border);
  border-radius: 10px;
  flex-wrap: wrap;
  justify-content: center;
}

.cat-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: 7px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--vp-c-text-2);
  font-size: 0.86rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.cat-btn:hover {
  color: var(--ks-highlight);
}

.cat-btn.active {
  background: var(--ks-accent-soft);
  color: var(--ks-accent-strong);
  border-color: var(--ks-accent-border);
  font-weight: 600;
}

.count-badge {
  font-size: 0.72rem;
  padding: 1px 6px;
  border-radius: 9999px;
  background: var(--vp-c-bg-soft);
  font-family: var(--ks-mono);
  color: var(--vp-c-text-3);
}

.showcase-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 22px;
}

.project-card {
  display: flex;
  flex-direction: column;
}

.card-top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 12px 18px;
  background: var(--vp-c-bg-soft);
  border-bottom: 1px solid var(--vp-c-border);
}

.card-subtitle {
  font-size: 0.74rem;
  color: var(--ks-accent-strong);
  font-weight: 600;
}

.project-badge {
  background: var(--vp-c-bg-alt);
  border: 1px solid var(--vp-c-border);
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 0.72rem;
  color: var(--vp-c-text-2);
  font-weight: 500;
}

.project-body {
  padding: 20px;
  display: flex;
  flex-direction: column;
  flex-grow: 1;
}

.project-name {
  font-size: 1.12rem;
  font-weight: 700;
  color: var(--ks-highlight);
  margin: 0 0 8px;
}

.project-desc {
  font-size: 0.89rem;
  color: var(--vp-c-text-2);
  line-height: 1.6;
  margin: 0 0 16px;
  flex-grow: 1;
}

.project-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 16px;
}

.tag-pill {
  font-size: 0.74rem;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-border);
  padding: 2px 8px;
  border-radius: 5px;
  color: var(--vp-c-text-2);
}

.project-footer {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-top: 12px;
  border-top: 1px solid var(--vp-c-border);
  font-size: 0.78rem;
  color: var(--vp-c-text-3);
}

.meta-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--ks-accent);
  flex-shrink: 0;
}

@media (max-width: 960px) {
  .showcase-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .showcase-grid {
    grid-template-columns: 1fr;
  }
}
</style>
