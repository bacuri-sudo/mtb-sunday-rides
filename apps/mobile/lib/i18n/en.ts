export const en = {
  // Tabs
  tabRides: 'Rides',
  tabTrails: 'Trails',
  tabMore: 'More',

  // Common
  back: 'Back',

  // Rides screen
  nextRides: 'Next Sunday rides',
  noUpcomingRides: 'No upcoming rides',
  noUpcomingRidesHint: 'Schedule a ride in Sanity Studio to show it here.',

  // Trails screen
  rebasDoCerrado: 'Rebas do Cerrado',
  noTrailsYet: 'No trails yet',
  noTrailsYetHint: 'Add trails in Sanity Studio to build the group catalog.',
  searchTrails: 'Search trails',
  noSearchResults: 'No trails match your search',

  // More screen
  moreTitle: 'More',
  appearance: 'Appearance',
  language: 'Language',
  light: 'Light',
  dark: 'Dark',
  system: 'System',
  languageAuto: 'Auto',
  languagePortuguese: 'Português',
  languageEnglish: 'English',
  notifications: 'Notifications',
  notificationsDesc:
    'Get Saturday 17:30 reminders and alerts when a Sunday ride changes or is cancelled.',
  notificationsOn: 'On',
  notificationsOff: 'Off',
  notificationsIosInstall:
    'To enable notifications on iPhone, tap Share in Safari, choose "Add to Home Screen", and open the app from the Home Screen icon.',
  notificationsDenied:
    'Notifications are blocked. Allow them in your browser or device settings for this site.',
  notificationsUnsupported: 'Push notifications are not supported in this browser.',
  notificationsError: 'Could not update notification settings. Please try again.',
  recommendations: 'Recommendations',
  recommendationsDesc: 'Tips and recommendations for your rides.',
  trailheads: 'Trailheads',
  trailheadsDesc: 'Map with all the trailheads for Rebas.',
  howToParticipate: 'How to participate',
  howToParticipateDesc: 'Everything you need to know to join the group rides.',
  about: 'About',
  aboutDesc: 'About Rebas do Cerrado and our mission.',
  contactAndCoordination: 'Contact and coordination',
  contactAndCoordinationDesc: 'Get in touch with the organizers.',
  responsibilityTerms: 'Terms of Responsibility',
  responsibilityTermsDesc:
    'As there are risks involved in mountain biking, read our Terms of Responsibility before riding with us.',
  store: 'Store',
  storeDesc: 'Rebas do Cerrado online store.',

  // Trail detail
  trail: 'Trail',
  trailNotFound: 'Trail not found',

  // Trail stats
  distance: 'Distance',
  climb: 'Climb',
  start: 'Start',
  eta: 'ETA',
  elevationProfile: 'Elevation profile',

  // Trail actions
  navigateToTrailhead: 'Navigate to trailhead',
  openOnWikiloc: 'Open on Wikiloc',
  downloadGpx: 'Download GPX',
  visitWebsite: 'Visit the Rebas website',
  copyLink: 'Copy link',

  // Ride list item
  navigate: 'Navigate',

  // Query state
  couldNotLoadData: 'Could not load data',
  tryAgain: 'Try again',

  // Trail photo
  noPhoto: 'No photo',
  photoOf: 'Photo of {{name}}',

  // Config required
  sanityNotConfigured: 'Sanity not configured',
  sanityConfigHint:
    'Copy apps/mobile/.env.example to .env and set EXPO_PUBLIC_SANITY_PROJECT_ID to your Sanity project ID.',

  // Not found
  pageNotFound: 'Page not found',
  screenDoesNotExist: "This screen doesn't exist.",
  goToHomeScreen: 'Go to home screen',

  // More detail (contact form)
  name: 'Name',
  email: 'Email',
  message: 'Message',
  sendMessage: 'Send Message',
  contactThankYou: 'Thank you for your message. We will get back to you as soon as possible.',

  // Alerts
  error: 'Error',
  couldNotOpenGoogleMaps: 'Could not open Google Maps.',
  couldNotOpenWikiloc: 'Could not open Wikiloc.',
  gpxUnavailable: 'GPX unavailable',
  noGpxFile: 'No GPX file uploaded for this trail yet.',
  couldNotDownloadGpx: 'Could not download the GPX file.',
  couldNotCopyLink: 'Could not copy the link.',
  linkCopied: 'Link copied',

  // Difficulty labels
  difficultyEasy: 'Easy',
  difficultyEasyMedium: 'Easy / Medium',
  difficultyMedium: 'Medium',
  difficultyMediumHard: 'Medium / Hard',
  difficultyHard: 'Hard',
  difficultyExtreme: 'Extreme',
  difficultyFilterHint: 'select a difficulty to jump to its trails',

  // Meta
  metaDescription: 'Rebas do Cerrado — Sunday mountain bike rides.',
} as const;

export type Translations = { [K in keyof typeof en]: string };
export type TranslationKey = keyof typeof en;
