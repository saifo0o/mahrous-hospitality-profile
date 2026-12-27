import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig(() => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    // Target Safari 14+ (iOS 14), Chrome 87, Firefox 78, Edge 88
    // Without this Vite defaults to ESNext which crashes older iOS Safari
    target: ['es2015', 'chrome87', 'firefox78', 'safari14', 'edge88'],
    outDir: "dist",
    sourcemap: false,
    rollupOptions: {
      output: {
        // Hashed files live under /assets so the host can cache them forever
        // (see the /assets header in vercel.json).
        entryFileNames: "assets/[name]-[hash].js",
        chunkFileNames: "assets/[name]-[hash].js",
        assetFileNames: "assets/[name]-[hash][extname]",
        manualChunks: (id) => {
          if (!id.includes('node_modules')) return;
          // Only name chunks that every page needs. The React chunk is closed
          // over its own dependencies, so it always initialises first. Anything
          // else is left to Rollup, which keeps page-only libraries (Supabase,
          // markdown, dates, tabs...) out of the first load. Do not add a
          // catch-all "vendor" chunk here: it would ship all of it to every page.
          if (/node_modules\/(react|react-dom|scheduler|react-router|react-router-dom|@remix-run\/router)\//.test(id)) return 'vendor-react';
          if (id.includes('lucide-react')) return 'vendor-icons';
          if (/node_modules\/(framer-motion|motion-dom|motion-utils)\//.test(id)) return 'vendor-motion';
        },
      },
    },
  },
}));