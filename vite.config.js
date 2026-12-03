import { defineConfig, loadEnv } from 'vite'
import { localApi } from './scripts/local-api.mjs'
import react from '@vitejs/plugin-react'

Object.assign(process.env, loadEnv(process.env.NODE_ENV || 'development', process.cwd(), ''));
export default defineConfig({
  envPrefix: [],
  define: Object.fromEntries([
    'VITE_FIREBASE_API_KEY', 'VITE_FIREBASE_AUTH_DOMAIN', 'VITE_FIREBASE_DATABASE_URL',
    'VITE_FIREBASE_PROJECT_ID', 'VITE_FIREBASE_STORAGE_BUCKET', 'VITE_FIREBASE_MESSAGING_SENDER_ID',
    'VITE_FIREBASE_APP_ID', 'VITE_FIREBASE_MEASUREMENT_ID', 'VITE_GA_ID',
  ].map(name => [`import.meta.env.${name}`, JSON.stringify(process.env[name] || '')])),
  plugins: [react(), localApi()],
  server: {
    watch: { ignored: ['**/.generated/**', '**/.netlify/**', '**/review-artifacts/**'] },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'animation': ['framer-motion'],
          'i18n': ['i18next', 'react-i18next'],
          'firebase-app': ['firebase/app'],
          'firebase-auth': ['firebase/auth'],
          'firebase-store': ['firebase/firestore'],
          'firebase-database': ['firebase/database'],
          'ui-libs': ['react-helmet-async'],
          'three-core': ['three'],
          'three-react': ['@react-three/fiber'],
        },
      },
    },
    chunkSizeWarningLimit: 700,
    minify: 'esbuild',
  },
})
