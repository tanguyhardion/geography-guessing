import L from "leaflet";

/**
 * Continuous mouse-wheel / trackpad zoom for a Leaflet map.
 *
 * Leaflet's own wheel handler zooms in fixed, debounced steps, which feels
 * jerky. This one accumulates wheel deltas into a target zoom and eases the
 * map toward it every frame, keeping the point under the cursor fixed.
 *
 * It drives the map through Leaflet's internal `_move` / `_moveStart` /
 * `_moveEnd` (the same calls Leaflet's own animations make), so vector layers
 * only get a cheap CSS transform per frame and redraw once at the end.
 * The map must be created with `scrollWheelZoom: false` and `zoomSnap: 0`.
 */

type InternalMap = L.Map & {
  _move(center: L.LatLng, zoom: number): L.Map;
  _moveStart(zoomChanged: boolean, noMoveStart: boolean): L.Map;
  _moveEnd(zoomChanged: boolean): L.Map;
  _stop(): L.Map;
};

/** Zoom levels per wheel pixel: one mouse notch (~100px) ≈ half a level. */
const SENSITIVITY = 1 / 200;
/** Fraction of the remaining distance covered each frame. */
const EASING = 0.22;

export function enableSmoothWheelZoom(leafletMap: L.Map): () => void {
  const map = leafletMap as InternalMap;
  const container = map.getContainer();

  let frame = 0;
  let moving = false;
  let zoom = 0;
  let goalZoom = 0;
  let anchorLatLng: L.LatLng | null = null;
  let anchorPoint = L.point(0, 0);

  function step() {
    const remaining = goalZoom - zoom;
    zoom = Math.abs(remaining) < 0.002 ? goalZoom : zoom + remaining * EASING;

    // Keep the latitude/longitude under the cursor at the same screen spot.
    const offset = anchorPoint.subtract(map.getSize().divideBy(2));
    const center = map.unproject(
      map.project(anchorLatLng!, zoom).subtract(offset),
      zoom,
    );
    map._move(center, zoom);

    if (zoom === goalZoom) {
      frame = 0;
      moving = false;
      map._moveEnd(true);
    } else {
      frame = requestAnimationFrame(step);
    }
  }

  function onWheel(event: WheelEvent) {
    event.preventDefault();
    event.stopPropagation();

    if (!moving) {
      map._stop(); // cancel any running fly/fit animation
      zoom = goalZoom = map.getZoom();
      map._moveStart(true, false);
      moving = true;
    }

    anchorPoint = map.mouseEventToContainerPoint(event as unknown as MouseEvent);
    // Re-base on the current (mid-animation) zoom so the anchor stays exact.
    anchorLatLng = map.unproject(
      map
        .project(map.getCenter(), zoom)
        .add(anchorPoint.subtract(map.getSize().divideBy(2))),
      zoom,
    );

    const delta = L.DomEvent.getWheelDelta(event);
    goalZoom = Math.min(
      map.getMaxZoom(),
      Math.max(map.getMinZoom(), goalZoom + delta * SENSITIVITY),
    );

    if (!frame) frame = requestAnimationFrame(step);
  }

  container.addEventListener("wheel", onWheel, { passive: false });
  return () => {
    container.removeEventListener("wheel", onWheel);
    if (frame) cancelAnimationFrame(frame);
  };
}
