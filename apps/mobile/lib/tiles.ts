import { getStadiaProvider } from './mapProviders';

const stadia = getStadiaProvider();

export function stadiaTileUrl(): string {
  return stadia.tileUrl;
}

export const stadiaAttribution = stadia.attribution;
