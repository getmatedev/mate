import './dev-counter/app.mate';

const key = 'mate-dev-counter-load-count';
const current = Number.parseInt(sessionStorage.getItem(key) ?? '0', 10);
sessionStorage.setItem(key, String(current + 1));
