export type MapProvider = {
  id: string;
  name: string;
  vendor: string;
  description: string;
  tileUrl: string;
  attribution: string;
  needsKey: boolean;
  maxZoom: number;
  retina: boolean;
};

const STADIA_KEY = process.env.EXPO_PUBLIC_STADIA_API_KEY;
const MAPTILER_KEY = process.env.EXPO_PUBLIC_MAPTILER_API_KEY;

function withQueryParam(base: string, name: string, value?: string): string {
  return value ? `${base}?${name}=${encodeURIComponent(value)}` : base;
}

export const SAMPLE_GPX_URL =
  'https://cdn.sanity.io/files/yz0hsbzv/production/30584f29b24b405d26befb3c64a05344b1c55432.gpx';

export const mapProviders: MapProvider[] = [
  {
    id: 'stadia-alidade-satellite',
    name: 'Alidade Satellite',
    vendor: 'Stadia Maps',
    description:
      'Current provider. Crisp satellite with subtle terrain labels. Requires a paid Stadia key outside localhost.',
    tileUrl: withQueryParam(
      'https://tiles.stadiamaps.com/tiles/alidade_satellite/{z}/{x}/{y}{r}.jpg',
      'api_key',
      STADIA_KEY
    ),
    attribution:
      '&copy; CNES, Distribution Airbus DS, &copy; Airbus DS, &copy; PlanetObserver (Contains Copernicus Data) | ' +
      '&copy; <a href="https://www.stadiamaps.com/" target="_blank">Stadia Maps</a> ' +
      '&copy; <a href="https://openmaptiles.org/" target="_blank">OpenMapTiles</a> ' +
      '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a> contributors',
    needsKey: !STADIA_KEY,
    maxZoom: 20,
    retina: true,
  },
  {
    id: 'esri-world-imagery',
    name: 'World Imagery',
    vendor: 'Esri',
    description:
      'Free satellite imagery, no API key required. Recommended alternative to Stadia.',
    tileUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution:
      'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community',
    needsKey: false,
    maxZoom: 19,
    retina: false,
  },
  {
    id: 'esri-world-imagery-clarity',
    name: 'World Imagery Clarity',
    vendor: 'Esri',
    description:
      'Newer Esri satellite mosaic (beta). Free, no API key required.',
    tileUrl:
      'https://clarity.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri &mdash; Source: Esri, Maxar',
    needsKey: false,
    maxZoom: 19,
    retina: false,
  },
  {
    id: 'maptiler-satellite',
    name: 'Satellite + labels',
    vendor: 'MapTiler',
    description:
      'High-res satellite with place and trail labels. Needs a free MapTiler key in EXPO_PUBLIC_MAPTILER_API_KEY.',
    tileUrl: withQueryParam(
      'https://api.maptiler.com/maps/hybrid/{z}/{x}/{y}.jpg',
      'key',
      MAPTILER_KEY
    ),
    attribution: '&copy; MapTiler &copy; OpenStreetMap contributors',
    needsKey: !MAPTILER_KEY,
    maxZoom: 21,
    retina: false,
  },
  {
    id: 'osm-standard',
    name: 'Standard',
    vendor: 'OpenStreetMap',
    description:
      'Baseline street map for reference. Free, no API key, not satellite.',
    tileUrl: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a> contributors',
    needsKey: false,
    maxZoom: 19,
    retina: false,
  },
];

export function getStadiaProvider(): MapProvider {
  return mapProviders.find((p) => p.id === 'stadia-alidade-satellite')!;
}

export function getMapTilerProvider(): MapProvider {
  return mapProviders.find((p) => p.id === 'maptiler-satellite')!;
}

export function getDefaultProvider(): MapProvider {
  return getMapTilerProvider();
}
