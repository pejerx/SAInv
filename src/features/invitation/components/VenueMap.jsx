import { useEffect, useRef, useState } from 'react';
// maplibre-gl v6 ships only named exports (no default), so import the namespace.
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
// v6 loads its web worker from a separate file. Vite doesn't place it next to the bundle,
// so hand maplibre the URL Vite emits for it (otherwise: "Worker failed to load" → fallback map).
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';

maplibregl.setWorkerUrl(maplibreWorkerUrl);

// Real street map (OpenStreetMap data, served free by OpenFreeMap: no API key, no account),
// re-coloured with the invitation's own colours and marked with big, easy-to-read labels.
const STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';

// Real positions (latitude / longitude) of well-known places around the venue.
// `side` = where the name sits next to its dot (`phone` = on small screens).
const LANDMARKS = [
  { name: 'Cebu IT Park', lat: 10.3299, lng: 123.9063, side: 'top', phone: 'left' },
  { name: 'Cebu Provincial Capitol', lat: 10.3167, lng: 123.89076, side: 'left', phone: 'top' },
  { name: 'Fuente Osmeña Circle', lat: 10.3106, lng: 123.8932, side: 'bottom', phone: 'bottom' },
  { name: 'Ayala Center Cebu', lat: 10.31778, lng: 123.905, side: 'top', phone: 'top' },
  { name: 'Cebu Business Park', lat: 10.31583, lng: 123.90583, side: 'left', phone: 'left' },
  { name: 'SM City Cebu', lat: 10.31111, lng: 123.91806, side: 'right', phone: 'bottom' },
];

// Neighbourhood names (the places guests travel from).
const AREAS = [
  { name: 'Lahug', lat: 10.3243, lng: 123.8983 },
  { name: 'Labangon', lat: 10.2991, lng: 123.8805 },
  { name: 'Mabolo', lat: 10.3138, lng: 123.9137 },
];

// The Gallery, Pope John Paul II Avenue (Garden of Envy)
const DEFAULT_VENUE = { lat: 10.32416, lng: 123.90934 };

// ---------------------------------------------------------------------------
// colours: mix the 3 editor colours into a map palette
// ---------------------------------------------------------------------------
function toRgb(hex = '#000000') {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((x) => x + x).join('') : h.padEnd(6, '0');
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) || 0);
}
function mix(a, b, weightOfA) {
  const ca = toRgb(a);
  const cb = toRgb(b);
  const out = ca.map((v, i) => Math.round(v * weightOfA + cb[i] * (1 - weightOfA)));
  return `#${out.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}
function palette(theme = {}) {
  const bg = theme.bg || '#f7f3ed';
  const text = theme.text || '#34332f';
  const accent = theme.accent || '#b87967';
  const land = mix(accent, bg, 0.16);
  return {
    land,
    landuse: mix(accent, bg, 0.2),
    building: mix(accent, bg, 0.3),
    park: mix('#9fb46e', land, 0.55),
    water: mix('#7fb5c6', bg, 0.75),
    roadMinor: mix(accent, bg, 0.42),
    roadMajor: mix(accent, bg, 0.8),
    casing: mix(accent, text, 0.72),
    label: text,
  };
}

// Re-colour every layer of the base map by what it shows (water, parks, roads...).
function restyle(map, p) {
  const layers = map.getStyle()?.layers || [];
  for (const layer of layers) {
    const { id, type } = layer;
    const src = layer['source-layer'] || '';
    const set = (prop, value) => {
      try { map.setPaintProperty(id, prop, value); } catch { /* layer has no such property */ }
    };
    const hide = () => {
      try { map.setLayoutProperty(id, 'visibility', 'none'); } catch { /* ignore */ }
    };

    if (type === 'background') set('background-color', p.land);
    else if (type === 'raster' || type === 'fill-extrusion' || type === 'hillshade') hide();
    else if (type === 'fill') {
      if (src === 'water') set('fill-color', p.water);
      else if (src === 'park' || /park|wood|grass|forest|pitch|cemetery|garden/.test(id)) set('fill-color', p.park);
      else if (src === 'building') { set('fill-color', p.building); set('fill-outline-color', p.building); }
      else set('fill-color', p.landuse);
    } else if (type === 'line') {
      if (src === 'waterway') set('line-color', p.water);
      else if (src === 'transportation' || src === 'aeroway') {
        if (/casing/.test(id)) set('line-color', p.casing);
        else if (/motorway|trunk|primary|secondary|tertiary|major/.test(id)) set('line-color', p.roadMajor);
        else set('line-color', p.roadMinor);
      } else hide(); // borders, park outlines…
    } else if (type === 'symbol') {
      // keep street names (helpful for finding the way), hide shop icons and other labels
      if (src === 'transportation_name') {
        set('text-color', p.label);
        set('text-halo-color', p.land);
      } else hide();
    }
  }
}

// ---------------------------------------------------------------------------
// marker elements
// ---------------------------------------------------------------------------
function venueElement(name) {
  const el = document.createElement('div');
  el.className = 'vm-venue';
  el.innerHTML = `
    <svg class="vm-pin" viewBox="0 0 40 52" aria-hidden="true">
      <path d="M20 51C20 51 3 32 3 19a17 17 0 0 1 34 0c0 13-17 32-17 32z" />
      <circle cx="20" cy="19" r="7" />
    </svg>
    <span class="vm-tag"></span>`;
  el.querySelector('.vm-tag').textContent = name;
  return el;
}
function landmarkElement(place, small) {
  const el = document.createElement('div');
  el.className = `vm-landmark vm-${small ? place.phone : place.side}`;
  el.innerHTML = '<span class="vm-dot"></span><span class="vm-name"></span>';
  el.querySelector('.vm-name').textContent = place.name;
  return el;
}
function areaElement(place) {
  const el = document.createElement('div');
  el.className = 'vm-area';
  el.textContent = place.name;
  return el;
}

// ---------------------------------------------------------------------------
// component
// ---------------------------------------------------------------------------
export default function VenueMap({ venue = {}, theme }) {
  const box = useRef(null);
  const [failed, setFailed] = useState(false);

  const lat = Number(venue.lat) || DEFAULT_VENUE.lat;
  const lng = Number(venue.lng) || DEFAULT_VENUE.lng;
  const name = venue.name || 'Venue';
  const colors = JSON.stringify(palette(theme));

  useEffect(() => {
    if (!box.current) return undefined;
    const p = JSON.parse(colors);

    // Opening view: close in on the venue, street level, with Lahug to the north-west and
    // Ayala Center just south (the pin sits in the upper half, clear of the cards under the map).
    const small = box.current.clientWidth < 640;
    box.current.classList.toggle('vm-small', small);
    const view = small
      ? { center: [lng, lat - 0.0024], zoom: 15 }
      : {
        bounds: [[lng - 0.0134, lat - 0.0074], [lng + 0.0134, lat + 0.0022]],
        // top padding keeps the pin below the soft fade at the top of the map
        fitBoundsOptions: { padding: { top: 120, bottom: 130, left: 30, right: 30 }, maxZoom: 16.5 },
      };

    let map;
    let loaded = false;
    try {
      map = new maplibregl.Map({
        container: box.current,
        style: STYLE_URL,
        ...view,
        attributionControl: false,
        cooperativeGestures: true, // page keeps scrolling; zoom with Ctrl + scroll or two fingers
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
      });
    } catch {
      setFailed(true); // e.g. the browser has no WebGL
      return undefined;
    }

    map.touchZoomRotate.disableRotation();
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    map.addControl(new maplibregl.AttributionControl({ compact: true }), 'top-left');

    // Switch to the backup map only if the map style itself cannot load (not for one slow tile).
    map.on('error', () => { if (!loaded) setFailed(true); });
    map.on('styledata', () => { loaded = true; });
    map.on('load', () => {
      restyle(map, p);
      // On phones start with the credits folded into the small (i) button so they don't cover the pin.
      if (small) box.current?.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show');
    });

    for (const area of AREAS) {
      new maplibregl.Marker({ element: areaElement(area), anchor: 'center' }).setLngLat([area.lng, area.lat]).addTo(map);
    }
    for (const place of LANDMARKS) {
      new maplibregl.Marker({ element: landmarkElement(place, small), anchor: 'center' }).setLngLat([place.lng, place.lat]).addTo(map);
    }
    new maplibregl.Marker({ element: venueElement(name), anchor: 'bottom' }).setLngLat([lng, lat]).addTo(map);

    return () => map.remove();
  }, [lat, lng, name, colors]);

  if (failed) {
    // Fallback: a normal Google map, so guests still see the location.
    return (
      <iframe
        className="vm-fallback"
        title={`Map to ${name}`}
        src={`https://www.google.com/maps?q=${lat},${lng}&z=15&output=embed`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    );
  }

  return <div className="vm-map" ref={box} role="region" aria-label={`Map showing ${name} and nearby landmarks`} />;
}