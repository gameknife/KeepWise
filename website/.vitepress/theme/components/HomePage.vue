<template>
  <div class="ks-home">
    <HomeHero />
    <FeaturePillars />
    <ExperienceShowcase />
    <SecuritySpecs />
    <QuickStartCli />
    <EcosystemTech />
  </div>
</template>

<script setup lang="ts">
import HomeHero from './HomeHero.vue'
import FeaturePillars from './FeaturePillars.vue'
import ExperienceShowcase from './ExperienceShowcase.vue'
import SecuritySpecs from './SecuritySpecs.vue'
import QuickStartCli from './QuickStartCli.vue'
import EcosystemTech from './EcosystemTech.vue'
</script>

<style scoped>
.ks-home {
  width: 100%;
  min-height: 100vh;
}
</style>
