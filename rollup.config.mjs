import { cpSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import resolve from '@rollup/plugin-node-resolve';
import typescript from '@rollup/plugin-typescript';
import terser from '@rollup/plugin-terser';

const isWatch = Boolean(process.env.ROLLUP_WATCH);

const STATIC_ASSETS = [
  ['index.html', 'dist/index.html'],
  ['public/favicon.svg', 'dist/favicon.svg'],
  ['src/styles/global.css', 'dist/styles/global.css'],
];

function copyStatic() {
  return {
    name: 'copy-static',
    buildStart() {
      for (const [src] of STATIC_ASSETS) {
        this.addWatchFile(src);
      }
    },
    writeBundle() {
      for (const [src, dest] of STATIC_ASSETS) {
        mkdirSync(dirname(dest), { recursive: true });
        cpSync(src, dest);
      }
    },
  };
}

export default {
  input: 'src/main.ts',
  output: {
    file: 'dist/main.js',
    format: 'es',
    sourcemap: true,
  },
  plugins: [
    resolve({ browser: true }),
    typescript({ tsconfig: './tsconfig.json' }),
    !isWatch && terser({ ecma: 2022, module: true }),
    copyStatic(),
  ].filter(Boolean),
};
