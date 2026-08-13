import type { Map as LeafletMap } from 'leaflet';

export const PAN_TOUCH_ACTION = 'pan-x pan-y';

function isCoarsePointer(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches
  );
}

/**
 * Locks the map so page scrolling is never hijacked by the map:
 * - wheel / two-finger trackpad scroll always scrolls the page (scrollWheelZoom off)
 * - on touch (coarse pointer) devices, one finger scrolls the page and two
 *   fingers pan the map
 * - on desktop, click-drag still pans the map
 *
 * Returns a cleanup function.
 */
export function applyGestureLock(map: LeafletMap): () => void {
  const container = map.getContainer();
  container.style.touchAction = PAN_TOUCH_ACTION;
  map.scrollWheelZoom.disable();

  if (!isCoarsePointer()) {
    return () => {};
  }

  map.dragging.disable();
  map.touchZoom.disable();

  let active = false;
  let last: { x: number; y: number } | null = null;

  function center(touches: TouchList) {
    if (touches.length !== 2) return null;
    return {
      x: (touches[0].clientX + touches[1].clientX) / 2,
      y: (touches[0].clientY + touches[1].clientY) / 2,
    };
  }

  function onTouchStart(e: TouchEvent) {
    if (e.touches.length >= 2) {
      active = true;
      last = center(e.touches);
    }
  }

  function onTouchMove(e: TouchEvent) {
    if (!active) return;
    const c = center(e.touches);
    if (!c || !last) {
      last = c;
      return;
    }
    e.preventDefault();
    map.panBy([c.x - last.x, c.y - last.y], { animate: false });
    last = c;
  }

  function onTouchEnd(e: TouchEvent) {
    if (e.touches.length < 2) {
      active = false;
      last = null;
    }
  }

  container.addEventListener('touchstart', onTouchStart, { passive: true });
  container.addEventListener('touchmove', onTouchMove, { passive: false });
  container.addEventListener('touchend', onTouchEnd, { passive: true });
  container.addEventListener('touchcancel', onTouchEnd, { passive: true });

  return () => {
    container.removeEventListener('touchstart', onTouchStart);
    container.removeEventListener('touchmove', onTouchMove);
    container.removeEventListener('touchend', onTouchEnd);
    container.removeEventListener('touchcancel', onTouchEnd);
  };
}

/** Inline script used by the native WebView (operates on the `map` global). */
export const GESTURE_LOCK_JS = `(function () {
  var container = document.getElementById('map');
  container.style.touchAction = '${PAN_TOUCH_ACTION}';
  map.scrollWheelZoom.disable();
  var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  if (!coarse) return;
  map.dragging.disable();
  map.touchZoom.disable();
  var active = false;
  var last = null;
  function center(touches) {
    if (touches.length !== 2) return null;
    return {
      x: (touches[0].clientX + touches[1].clientX) / 2,
      y: (touches[0].clientY + touches[1].clientY) / 2
    };
  }
  container.addEventListener('touchstart', function (e) {
    if (e.touches.length >= 2) { active = true; last = center(e.touches); }
  }, { passive: true });
  container.addEventListener('touchmove', function (e) {
    if (!active) return;
    var c = center(e.touches);
    if (!c || !last) { last = c; return; }
    e.preventDefault();
    map.panBy([c.x - last.x, c.y - last.y], { animate: false });
    last = c;
  }, { passive: false });
  container.addEventListener('touchend', function (e) {
    if (e.touches.length < 2) { active = false; last = null; }
  }, { passive: true });
  container.addEventListener('touchcancel', function () { active = false; last = null; }, { passive: true });
})();`;
