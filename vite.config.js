import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { visualizer } from "rollup-plugin-visualizer";
import viteCompression from "vite-plugin-compression";

// https://vitejs.dev/config/
export default defineConfig(({ command, mode }) => {
  const isProduction = mode === "production";
  const isAnalyze = process.env.ANALYZE === "true";

  return {
    plugins: [
      react({
        fastRefresh: true,
        babel: {
          plugins: isProduction
            ? [["transform-remove-console", { exclude: ["error", "warn"] }]]
            : [],
        },
      }),

      // Only compress in production and not during analysis
      isProduction && !isAnalyze &&
        viteCompression({
          algorithm: "gzip",
          threshold: 10240,
        }),

      isProduction && !isAnalyze &&
        viteCompression({
          algorithm: "brotliCompress",
          threshold: 10240,
        }),

      // Bundle analyzer - only when ANALYZE=true
      isAnalyze &&
        visualizer({
          filename: "dist/stats.html",
          open: true,
          gzipSize: true,
          brotliSize: true,
        }),
    ].filter(Boolean),

    build: {
      outDir: "dist",
      sourcemap: isProduction ? false : true, // Disable sourcemaps in production
      minify: "esbuild", // Faster than terser
      target: "es2020",
      cssTarget: "es2020",
      cssCodeSplit: true,

      // Use esbuild for minification (faster)
      terserOptions: isProduction
        ? {
            compress: {
              drop_console: true,
              drop_debugger: true,
              pure_funcs: ["console.log", "console.info", "console.debug"],
            },
            format: {
              comments: false,
            },
          }
        : {},

      rollupOptions: {
        output: {
          manualChunks: {
            // Core React
            react: ["react", "react-dom"],
            
            // UI libraries (only include if used)
            ...(true && { ui: ["react-icons", "react-hot-toast"] }),
            
            // Animation (only if used)
            ...(true && { animation: ["framer-motion"] }),
          },

          // Simplified file naming
          entryFileNames: "assets/[name].[hash].js",
          chunkFileNames: "assets/[name].[hash].js",
          assetFileNames: (assetInfo) => {
            const ext = assetInfo.name.split(".").pop();
            
            // Organize by file type
            if (/\.(css)$/.test(assetInfo.name)) {
              return "assets/css/[name].[hash].[ext]";
            }
            if (/\.(png|jpe?g|gif|svg|webp|ico)$/.test(assetInfo.name)) {
              return "assets/images/[name].[hash].[ext]";
            }
            if (/\.(woff2?|ttf|eot)$/.test(assetInfo.name)) {
              return "assets/fonts/[name].[hash].[ext]";
            }
            return "assets/[name].[hash].[ext]";
          },
        },
      },

      chunkSizeWarningLimit: 1000,
      assetsInlineLimit: 4096,
      reportCompressedSize: false, // Disable for faster builds
      polyfillDynamicImport: false,
      polyfillModulePreload: true,
    },

    server: {
      port: 5173,
      open: true,
      watch: {
        usePolling: false,
        ignored: ["**/node_modules/**", "**/dist/**"],
      },
    },

    preview: {
      port: 5173,
      cors: true,
    },

    resolve: {
      alias: {
        "@": "/src",
        "@components": "/src/components",
        "@sections": "/src/components/sections",
        "@hooks": "/src/hooks",
        "@context": "/src/context",
        "@assets": "/src/assets",
        "@utils": "/src/utils",
        "@styles": "/src/styles",
      },
    },

    optimizeDeps: {
      include: ["react", "react-dom"],
      exclude: [],
    },

    css: {
      devSourcemap: !isProduction,
      modules: {
        generateScopedName: isProduction
          ? "[hash:base64:8]"
          : "[name]__[local]--[hash:base64:5]",
      },
    },

    define: {
      __APP_VERSION__: JSON.stringify(process.env.npm_package_version),
      __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
    },

    esbuild: {
      logOverride: { "this-is-undefined-in-esm": "silent" },
      treeShaking: true,
    },
  };
});