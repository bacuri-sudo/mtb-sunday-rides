const trailFields = /* groq */ `
  _id,
  name,
  slug,
  difficulty,
  distanceKm,
  climbingMeters,
  estimatedMinutes,
  "meetingPointLabel": meetingPoint->name,
  startTime,
  "meetingPoint": meetingPoint->location,
  description,
  websiteUrl,
  wikilocUrl,
  "photoUrl": photo.asset->url,
  "gpxUrl": gpxFile.asset->url,
  "gpxFilename": gpxFile.asset->originalFilename
`;

export const upcomingRidesQuery = /* groq */ `
  *[_type == "ride" && string::split(date, "T")[0] >= string::split(now(), "T")[0] && status == "scheduled"] | order(date asc) {
    _id,
    date,
    status,
    notes,
    "trail": trail->{ ${trailFields} }
  }
`;

export const allTrailsQuery = /* groq */ `
  *[_type == "trail"] | order(name asc) { ${trailFields} }
`;

export const trailBySlugQuery = /* groq */ `
  *[_type == "trail" && slug.current == $slug][0] { ${trailFields} }
`;

export const allMeetingPointsQuery = /* groq */ `
  *[_type == "meetingPoint"] | order(name asc) {
    _id,
    name,
    "shortName": short_name,
    location
  }
`;
