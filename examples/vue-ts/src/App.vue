<script setup lang="ts">
// This starter template is using Vue 3 <script setup> SFCs
// Check out https://v3.vuejs.org/api/sfc-script-setup.html#sfc-script-setup
import HelloWorld from './components/HelloWorld.vue'
import { I18N } from 'simple-i18n-ts'
import { en, enGB, es, fr, de, zh } from './locales'
import { reactive } from 'vue';

const i18n = reactive(new I18N(en))
i18n.add('es', es)
i18n.add('fr', fr)
i18n.add('de', de)
i18n.add('zh', zh)
i18n.addPartial('en-GB', enGB) // only the British spellings; the rest falls back to en
i18n.selectLang() // pick the browser's language now that all languages are registered


</script>

<template>
  <img alt="Vue logo" src="./assets/logo.png" />
  <HelloWorld :msg="i18n.msg.title" :i18n="i18n" />
</template>

<style>
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-align: center;
  color: #2c3e50;
  margin-top: 60px;
}
</style>
