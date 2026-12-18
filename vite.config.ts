import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  optimizeDeps: {
    exclude: ['pdfjs-dist'],
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        manualChunks: {
          'pdf-lib': ['@cantoo/pdf-lib', '@pdf-lib/fontkit'],
          'pdfjs': ['pdfjs-dist'],
          'office-xlsx': ['xlsx'],
          'office-word': ['mammoth', 'docx'],
          'office-pptx': ['pptxgenjs', 'jszip'],
        },
      },
    },
  },
});
