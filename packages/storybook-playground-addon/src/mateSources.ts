/// <reference types="vite/client" />

export const mateSources = import.meta.glob('../../../tests/src/**/*.mate', {
  as: 'raw',
  eager: true
});
