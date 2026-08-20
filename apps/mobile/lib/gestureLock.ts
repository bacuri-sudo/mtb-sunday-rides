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
 * - wheel / trackpad scroll always scrolls the page (scrollWheelZoom off)
 * - single finger: the map does nothing — the page scrolls instead
 * - two-finger drag: pans the map, following the finger direction
 * - two-finger pinch: zooms in and out
 * - on desktop, click-drag still pans the map
 *
 * Pass `{ allowSingleFingerDrag: true }` for full-screen maps (e.g. trailheads)
 * where single-finger drag should pan the map instead of scrolling the page.
 *
 * Leaflet's native TouchZoom supplies the two-finger behavior: its midpoint
 * translation pans the map and its distance ratio zooms. `touch-action:
 * pan-x pan-y` lets the browser keep single-finger gestures for page scrolling
 * while two-finger gestures still reach the map.
 *
 * Returns a cleanup function.
 */
export function applyGestureLock(
  map: LeafletMap,
  options?: { allowSingleFingerDrag?: boolean }
): () => void {
  const container = map.getContainer();
  map.scrollWheelZoom.disable();

  if (options?.allowSingleFingerDrag) {
    // Fully interactive map: single-finger drag pans, two-finger pinch zooms.
    container.style.touchAction = 'none';
    return () => {};
  }

  container.style.touchAction = PAN_TOUCH_ACTION;

  if (!isCoarsePointer()) {
    return () => {};
  }

  // Single finger never pans the map — the page scrolls instead. TouchZoom
  // stays enabled: it only reacts to two-finger gestures (drag pans, pinch
  // zooms) so the two-finger contract above is preserved.
  map.dragging.disable();

  return () => {};
}

/**
 * Inline script used by the native WebView (operates on the `map` global).
 * Pass `{ allowSingleFingerDrag: true }` to keep single-finger drag enabled.
 */
export function gestureLockScript(options?: { allowSingleFingerDrag?: boolean }): string {
  const touchAction = options?.allowSingleFingerDrag ? 'none' : `'${PAN_TOUCH_ACTION}'`;
  return `(function () {
  var container = document.getElementById('map');
  container.style.touchAction = ${touchAction};
  map.scrollWheelZoom.disable();
  if (${options?.allowSingleFingerDrag ? 'false' : '(window.matchMedia && window.matchMedia(\'(pointer: coarse)\').matches)'}) return;
  map.dragging.disable();
})();`;
}
