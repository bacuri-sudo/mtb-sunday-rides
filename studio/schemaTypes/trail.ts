import { defineField, defineType } from 'sanity';

export const difficultyOptions = [
  { title: 'Easy', value: 'easy' },
  { title: 'Easy / Medium', value: 'easy-medium' },
  { title: 'Medium', value: 'medium' },
  { title: 'Medium / Hard', value: 'medium-hard' },
  { title: 'Hard', value: 'hard' },
  { title: 'Extreme', value: 'extreme' },
] as const;

export const trail = defineType({
  name: 'trail',
  title: 'Trail',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: { source: 'name', maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'photo',
      title: 'Photo',
      type: 'image',
      options: { hotspot: true },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'difficulty',
      title: 'Difficulty',
      type: 'string',
      options: { list: difficultyOptions, layout: 'radio' },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'distanceKm',
      title: 'Distance (km)',
      type: 'number',
      validation: (rule) => rule.required().positive(),
    }),
    defineField({
      name: 'climbingMeters',
      title: 'Climbing height (m)',
      type: 'number',
      validation: (rule) => rule.required().min(0),
    }),
    defineField({
      name: 'estimatedMinutes',
      title: 'Estimated time (minutes)',
      type: 'number',
      validation: (rule) => rule.required().positive(),
    }),
    defineField({
      name: 'startTime',
      title: 'Start time',
      description: 'When the ride starts (e.g. "07:00 AM")',
      type: 'string',
    }),
    defineField({
      name: 'meetingPointLabel',
      title: 'Meeting point / trail head',
      description: 'Human-readable name shown in the app (e.g. "Main parking lot")',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'meetingPoint',
      title: 'Meeting point coordinates',
      description: 'Used to open Google Maps driving directions',
      type: 'geopoint',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 5,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'websiteUrl',
      title: 'Rebas do Cerrado website link',
      description: 'Link to this trail on the Rebas do Cerrado website',
      type: 'url',
      validation: (rule) =>
        rule.uri({ scheme: ['http', 'https'] }),
    }),
    defineField({
      name: 'wikilocUrl',
      title: 'Wikiloc link',
      type: 'url',
      validation: (rule) =>
        rule.required().uri({ scheme: ['http', 'https'] }),
    }),
    defineField({
      name: 'gpxFile',
      title: 'GPX file',
      type: 'file',
      options: {
        accept: '.gpx,application/gpx+xml,application/xml',
      },
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: {
      title: 'name',
      subtitle: 'difficulty',
      media: 'photo',
    },
    prepare({ title, subtitle, media }) {
      return {
        title,
        subtitle: subtitle ? `Difficulty: ${subtitle}` : undefined,
        media,
      };
    },
  },
});
