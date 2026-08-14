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
 * - on desktop, click-drag still pans the map
 * - on touch (coarse pointer) devices the map is fully interactive: one finger
 *   pans and two fingers pinch-zoom. The container uses `touch-action: none`,
 *   which is the only value that guarantees Leaflet receives every touch
 *   gesture on all mobile browsers (with `pan-x pan-y`, iOS Safari cancels
 *   multi-finger gestures and pinch-zoom silently fails).
 *
 * Returns a cleanup function.
 */
export function applyGestureLock(map: LeafletMap): () => void {
  const container = map.getContainer();
  map.scrollWheelZoom.disable();

  if (!isCoarsePointer()) {
    container.style.touchAction = PAN_TOUCH_ACTION;
    return () => {};
  }

  container.style.touchAction = 'none';
  map.touchZoom.enable();
  map.dragging.enable();

  return () => {};
}

/** Inline script used by the native WebView (operates on the `map` global). */
export const GESTURE_LOCK_JS = `(function () {
  var container = document.getElementById('map');
  map.scrollWheelZoom.disable();
  var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  container.style.touchAction = coarse ? 'none' : '${PAN_TOUCH_ACTION}';
  if (!coarse) return;
  map.touchZoom.enable();
  map.dragging.enable();
})();`;
