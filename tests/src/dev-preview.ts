import './hello-world/hello-world.mate';

const key = 'mate-dev-preview-load-count';
const current = Number.parseInt(sessionStorage.getItem(key) ?? '0', 10);
sessionStorage.setItem(key, String(current + 1));
