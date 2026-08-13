const STADIA_KEY = process.env.EXPO_PUBLIC_STADIA_API_KEY;

export function stadiaTileUrl(): string {
  const base = 'https://tiles.stadiamaps.com/tiles/alidade_satellite/{z}/{x}/{y}{r}.jpg';
  return STADIA_KEY ? `${base}?api_key=${encodeURIComponent(STADIA_KEY)}` : base;
}

export const stadiaAttribution =
  '&copy; CNES, Distribution Airbus DS, &copy; Airbus DS, &copy; PlanetObserver (Contains Copernicus Data) | ' +
  '&copy; <a href="https://www.stadiamaps.com/" target="_blank">Stadia Maps</a> ' +
  '&copy; <a href="https://openmaptiles.org/" target="_blank">OpenMapTiles</a> ' +
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a> contributors';
