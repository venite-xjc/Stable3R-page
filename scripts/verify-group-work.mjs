import assert from 'node:assert/strict';
import vm from 'node:vm';

export function verifyGroupWorkController(source) {
  assert(!/requestAnimationFrame|setInterval\s*\(|setTimeout\s*\(|fetch\s*\(|behavior:\s*['"]smooth/.test(source));
  const handlers = {};
  const previous = {addEventListener: (_event, listener) => { handlers.previous = listener; }};
  const next = {addEventListener: (_event, listener) => { handlers.next = listener; }};
  const controls = {hidden: true};
  const child = {getBoundingClientRect: () => ({width: 260})};
  const gallery = {
    clientWidth: 920, scrollWidth: 920, scrollLeft: 0, firstElementChild: child,
    addEventListener: (event, listener) => { handlers[event] = listener; },
    scrollBy: options => {
      assert.equal(options.behavior, 'auto');
      gallery.scrollLeft = Math.max(0, Math.min(gallery.scrollWidth - gallery.clientWidth, gallery.scrollLeft + options.left));
      handlers.scroll?.();
    }
  };
  const elements = {'group-work-gallery': gallery, 'group-work-controls': controls, 'group-work-prev': previous, 'group-work-next': next};
  class ResizeObserver {
    constructor(listener) { handlers.resize = listener; }
    observe() { handlers.resize(); }
  }
  vm.runInNewContext(source, {
    document: {getElementById: id => elements[id]},
    window: {ResizeObserver}, ResizeObserver,
    getComputedStyle: () => ({columnGap: '20px'})
  });
  assert(controls.hidden && previous.disabled && next.disabled, 'Fitting desktop gallery needs no controls');
  gallery.clientWidth = 354; gallery.scrollWidth = 1100; handlers.resize();
  assert(!controls.hidden && previous.disabled && !next.disabled);
  handlers.next(); assert.equal(gallery.scrollLeft, 280); assert(!previous.disabled);
  handlers.previous(); assert.equal(gallery.scrollLeft, 0);
  let prevented = false;
  handlers.keydown({target: gallery, key: 'ArrowRight', preventDefault: () => { prevented = true; }});
  assert(prevented && gallery.scrollLeft === 280);
  handlers.keydown({target: child, key: 'ArrowRight', preventDefault: () => { throw Error('Do not intercept link keys'); }});
  assert.equal(gallery.scrollLeft, 280);
  gallery.scrollLeft = 746; handlers.scroll(); assert(next.disabled && !previous.disabled);
  gallery.clientWidth = 1100; handlers.resize(); assert(controls.hidden);
  return {cases: 8, manualOnly: true, keyboardSupported: true, controlsHiddenWhenUnneeded: true};
}
