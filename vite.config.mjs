import { defineConfig } from "vite";

export default defineConfig({
    server: {
        // Projet sur /mnt/c lancé depuis WSL : les modifications de fichiers ne sont
        // pas signalées à Linux, donc Vite vérifie lui-même les fichiers régulièrement.
        watch: {
            usePolling: true,
            interval: 300
        }
    }
});
