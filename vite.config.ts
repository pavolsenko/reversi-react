import * as path from 'path';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { configDefaults } from 'vitest/config';

export default defineConfig({
    plugins: [react()],
    build: {
        target: 'esnext',
    },
    worker: {
        format: 'es',
    },
    resolve: {
        alias: {
            '@': path.resolve(import.meta.dirname, './src'),
        },
    },
    test: {
        globals: true,
        environment: 'jsdom',
        exclude: [...configDefaults.exclude],
    },
});
