<template>
  <section id="features" class="features-section">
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

      <div class="features-grid">
        <div v-for="(feat, idx) in t.items" :key="idx" class="feature-card ks-card">
          <div class="card-glow" :style="{ background: feat.glowColor }"></div>

          <div class="card-header">
            <component :is="getIcon(feat.icon)" class="card-title-icon" />
            <h3 class="card-title">{{ feat.title }}</h3>
          </div>

          <p class="card-summary">{{ feat.summary }}</p>

          <ul class="card-points">
            <li v-for="(pt, pIdx) in feat.points" :key="pIdx">
              <svg class="check-icon" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
              </svg>
              <span>{{ pt }}</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { h, computed } from 'vue'
import { useData } from 'vitepress'
import { zhCN, enUS } from '../i18n'

const { lang } = useData()
const isEn = computed(() => lang.value === 'en-US')
const t = computed(() => (isEn.value ? enUS.features : zhCN.features))

const iconMap: Record<string, () => ReturnType<typeof h>> = {
  heart: () => h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
    h('path', { d: 'M3 12h4l3-9 4 18 3-9h4' })
  ]),
  map: () => h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
    h('polygon', { points: '3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21' }),
    h('line', { x1: '9', y1: '3', x2: '9', y2: '18' }),
    h('line', { x1: '15', y1: '6', x2: '15', y2: '21' })
  ]),
  spark: () => h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
    h('path', { d: 'M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z' })
  ]),
  shield: () => h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
    h('path', { d: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' }),
    h('path', { d: 'M9 12l2 2 4-4' })
  ]),
  chart: () => h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
    h('polyline', { points: '22 12 18 12 15 21 9 3 6 12 2 12' })
  ]),
  file: () => h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
    h('path', { d: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' }),
    h('polyline', { points: '14 2 14 8 20 8' }),
    h('line', { x1: '8', y1: '13', x2: '16', y2: '13' }),
    h('line', { x1: '8', y1: '17', x2: '13', y2: '17' })
  ]),
  sliders: () => h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
    h('line', { x1: '4', y1: '21', x2: '4', y2: '14' }),
    h('line', { x1: '4', y1: '10', x2: '4', y2: '3' }),
    h('line', { x1: '12', y1: '21', x2: '12', y2: '12' }),
    h('line', { x1: '12', y1: '8', x2: '12', y2: '3' }),
    h('line', { x1: '20', y1: '21', x2: '20', y2: '16' }),
    h('line', { x1: '20', y1: '12', x2: '20', y2: '3' }),
    h('line', { x1: '1', y1: '14', x2: '7', y2: '14' }),
    h('line', { x1: '9', y1: '8', x2: '15', y2: '8' }),
    h('line', { x1: '17', y1: '16', x2: '23', y2: '16' })
  ]),
  grid: () => h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
    h('rect', { x: '3', y: '3', width: '7', height: '7', rx: '1.5' }),
    h('rect', { x: '14', y: '3', width: '7', height: '7', rx: '1.5' }),
    h('rect', { x: '14', y: '14', width: '7', height: '7', rx: '1.5' }),
    h('rect', { x: '3', y: '14', width: '7', height: '7', rx: '1.5' })
  ]),
  git: () => h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
    h('circle', { cx: '18', cy: '18', r: '3' }),
    h('circle', { cx: '6', cy: '6', r: '3' }),
    h('path', { d: 'M13 6h3a2 2 0 0 1 2 2v7' }),
    h('line', { x1: '6', y1: '9', x2: '6', y2: '21' })
  ]),
  compass: () => h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
    h('circle', { cx: '12', cy: '12', r: '10' }),
    h('polygon', { points: '16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76' })
  ])
}

const getIcon = (name: string) => iconMap[name] || iconMap.spark
</script>

<style scoped>
.features-section {
  padding: 96px 24px;
  position: relative;
}

.container {
  max-width: 1120px;
  margin: 0 auto;
}

.section-header {
  text-align: center;
  margin-bottom: 56px;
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

.features-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
}

.feature-card {
  padding: 28px 30px;
  display: flex;
  flex-direction: column;
}

.card-glow {
  position: absolute;
  top: -40px;
  right: -40px;
  width: 160px;
  height: 160px;
  border-radius: 50%;
  filter: blur(50px);
  pointer-events: none;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 11px;
  min-height: 32px;
  margin-bottom: 10px;
}

.card-title-icon {
  width: 22px;
  height: 22px;
  color: var(--ks-accent);
  flex-shrink: 0;
  transition: transform 0.2s ease;
}

.feature-card:hover .card-title-icon {
  transform: scale(1.08);
}

.card-title {
  font-size: 1.22rem;
  font-weight: 700;
  margin: 0;
  color: var(--ks-highlight);
}

.card-summary {
  font-size: 0.94rem;
  color: var(--vp-c-text-2);
  line-height: 1.65;
  margin: 0 0 16px;
}

.card-points {
  list-style: none;
  padding: 16px 0 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 11px;
  border-top: 1px solid var(--vp-c-border);
}

.card-points li {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 0.9rem;
  color: var(--vp-c-text-2);
  line-height: 1.55;
}

.check-icon {
  width: 16px;
  height: 16px;
  color: var(--ks-accent);
  flex-shrink: 0;
  margin-top: 3px;
}

@media (max-width: 840px) {
  .features-grid {
    grid-template-columns: 1fr;
  }
  .feature-card {
    padding: 24px;
  }
}
</style>
