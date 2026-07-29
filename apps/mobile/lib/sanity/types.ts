export type TrailDifficulty = 'easy' | 'easy-medium' | 'medium' | 'medium-hard' | 'hard' | 'extreme';

export type RideStatus = 'scheduled' | 'cancelled';

export type GeoPoint = {
  _type: 'geopoint';
  lat: number;
  lng: number;
};

export type Trail = {
  _id: string;
  _type: 'trail';
  name: string;
  slug: { current: string };
  difficulty: TrailDifficulty;
  distanceKm: number;
  climbingMeters: number;
  estimatedMinutes: number;
  meetingPointLabel: string;
  startTime?: string;
  meetingPoint: GeoPoint;
  description: string;
  wikilocUrl: string;
  photoUrl?: string | null;
  gpxUrl?: string | null;
  gpxFilename?: string | null;
};

export type Ride = {
  _id: string;
  _type: 'ride';
  date: string;
  status: RideStatus;
  notes?: string;
  trail: Trail;
};
