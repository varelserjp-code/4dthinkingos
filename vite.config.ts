import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  base: "/4dthinkingos/",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: "auto",
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
        runtimeCaching: [
          {
            urlPattern: /\.(?:js|css|html)$/,
            handler: "NetworkFirst",
            options: {
              cacheName: "thought-workbench-static",
              expiration: { maxEntries: 60, maxAgeSeconds: 30 * 24 * 60 * 60 },
            },
          },
          {
            urlPattern: /\.(?:png|jpg|jpeg|svg|gif|ico|webp)$/,
            handler: "CacheFirst",
            options: {
              cacheName: "thought-workbench-images",
              expiration: { maxEntries: 60, maxAgeSeconds: 90 * 24 * 60 * 60 },
            },
          },
        ],
      },
      manifest: {
        name: "Thought Workbench",
        short_name: "tw",
        description: "4D 知識管理 システム — ノード・球体・タイムライン",
        theme_color: "#020202",
        background_color: "#020202",
        display: "standalone",
        orientation: "landscape",
        start_url: "/",
        icons: [
          { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" },
        ],
      },
      devOptions: {
        enabled: false, // dev サーバーでは SW を無効にして開発体験を維持
      },
    }),
  ],
  server: {
    port: 5173,
    open: false,
  },
});
