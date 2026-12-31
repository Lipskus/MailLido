import {defineConfig} from '@playwright/test'
import base from './playwright.config'

// A separate run must not replace the results or traces of the main suite.
export default defineConfig({
 ...base,
 testDir:'qa',
 testMatch:'**/responsive.spec.ts',
 reporter:'list',
 outputDir:'test-results/responsive',
})
