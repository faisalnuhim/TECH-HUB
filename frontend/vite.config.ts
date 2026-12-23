import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        // مكتبات ما تتغير بين التحديثات، وكلها تنزل أول زيارة أصلاً:
        // نحطها في ملفات لحالها عشان المتصفح يخليها في الكاش لما ننزل تحديث للموقع.
        // (MUI نخليه على التقسيم التلقائي، عشان مكونات صفحات الأدمن والسلة ما تنزل مع الرئيسية)
        codeSplitting: {
          groups: [
            {
              name: 'react',
              test: /[\\/]node_modules[\\/](react|react-dom|scheduler|react-router|react-router-dom|cookie|set-cookie-parser)[\\/]/,
              priority: 20,
            },
            {
              name: 'motion',
              test: /[\\/]node_modules[\\/](framer-motion|motion-dom|motion-utils)[\\/]/,
              priority: 10,
            },
          ],
        },
      },
    },
  },
})
