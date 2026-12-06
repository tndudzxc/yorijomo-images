import { defineConfig } from 'vite';

// base './' : 빌드 결과를 어느 경로에 올려도(아티팩트, Capacitor) 그대로 열린다.
export default defineConfig({ base: './', build: { chunkSizeWarningLimit: 2000 } });
