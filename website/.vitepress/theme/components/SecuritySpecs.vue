<template>
  <section id="specs" class="specs-section">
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

      <div class="metrics-grid">
        <div v-for="(metric, idx) in t.metrics" :key="idx" class="metric-card ks-card">
          <div class="metric-val">
            {{ metric.val }} <span class="metric-unit">{{ metric.unit }}</span>
          </div>
          <div class="metric-label">{{ metric.label }}</div>
          <div class="metric-sub">{{ metric.sub }}</div>
        </div>
      </div>

      <div class="table-card ks-card">
        <div class="table-header">
          <div class="table-title">{{ t.tableTitle }}</div>
          <div class="table-env ks-mono">{{ t.tableEnv }}</div>
        </div>

        <div class="table-responsive">
          <table class="specs-table">
            <thead>
              <tr>
                <th v-for="(header, hIdx) in t.tableHeaders" :key="hIdx">{{ header }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, idx) in t.rows" :key="idx" :class="{ 'highlight-row': row.highlight }">
                <td class="col-item">{{ row.item }}</td>
                <td class="col-value ks-mono">
                  <span class="value-badge">{{ row.value }}</span>
                </td>
                <td class="col-detail">{{ row.detail }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="table-footer">
          <span>{{ t.footerLabel }}</span>
          <code class="ks-mono">{{ t.footerCode }}</code>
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
const t = computed(() => (isEn.value ? enUS.specs : zhCN.specs))
</script>

<style scoped>
.specs-section {
  padding: 96px 24px;
  position: relative;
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

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 28px;
}

.metric-card {
  padding: 24px 18px;
  text-align: center;
}

.metric-val {
  font-size: 1.85rem;
  font-weight: 800;
  font-family: var(--ks-mono);
  line-height: 1.1;
  margin-bottom: 8px;
  color: var(--ks-accent-strong);
}

.metric-unit {
  font-size: 0.92rem;
  font-weight: 600;
  color: var(--vp-c-text-3);
}

.metric-label {
  font-size: 0.94rem;
  font-weight: 700;
  color: var(--ks-highlight);
  margin-bottom: 4px;
}

.metric-sub {
  font-size: 0.78rem;
  color: var(--vp-c-text-3);
  line-height: 1.4;
}

.table-card {
  overflow: hidden;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  background: var(--vp-c-bg-soft);
  border-bottom: 1px solid var(--vp-c-border);
  flex-wrap: wrap;
}

.table-title {
  font-weight: 700;
  font-size: 0.96rem;
  color: var(--ks-highlight);
}

.table-env {
  font-size: 0.78rem;
  color: var(--vp-c-text-3);
}

.table-responsive {
  overflow-x: auto;
}

.specs-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  font-size: 0.88rem;
}

.specs-table th {
  padding: 12px 18px;
  background: var(--vp-c-bg-alt);
  color: var(--vp-c-text-3);
  font-weight: 600;
  border-bottom: 1px solid var(--vp-c-border);
}

.specs-table td {
  padding: 13px 18px;
  border-bottom: 1px solid var(--vp-c-divider);
}

.highlight-row {
  background: var(--ks-accent-soft);
}

.col-item {
  font-weight: 600;
  color: var(--ks-highlight);
  white-space: nowrap;
}

.value-badge {
  display: inline-block;
  font-size: 0.8rem;
  padding: 3px 9px;
  border-radius: 6px;
  background: var(--vp-c-bg-alt);
  color: var(--ks-accent-strong);
  border: 1px solid var(--vp-c-border);
  font-weight: 600;
}

.col-detail {
  color: var(--vp-c-text-2);
  line-height: 1.55;
}

.table-footer {
  padding: 13px 20px;
  background: var(--vp-c-bg-soft);
  font-size: 0.82rem;
  color: var(--vp-c-text-2);
  display: flex;
  align-items: center;
  gap: 10px;
  border-top: 1px solid var(--vp-c-border);
  flex-wrap: wrap;
}

.table-footer code {
  color: var(--ks-accent-strong);
  background: var(--vp-c-bg-alt);
  border: 1px solid var(--vp-c-border);
  padding: 3px 8px;
  border-radius: 6px;
  font-size: 0.8rem;
}

@media (max-width: 900px) {
  .metrics-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 520px) {
  .metrics-grid {
    grid-template-columns: 1fr;
  }
}
</style>
