export function createPreviewNameFactory(now = Date.now) {
  let sequence = 0;
  return () => `custom-component-${now()}-${++sequence}`;
}
