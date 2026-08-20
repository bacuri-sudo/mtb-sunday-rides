import { defineField, defineType } from 'sanity';

export const meetingPoint = defineType({
  name: 'meetingPoint',
  title: 'Meeting point',
  description: 'A trail head / meeting location shared by one or more trails.',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      description: 'Human-readable name shown in the app (e.g. "Main parking lot")',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'short_name',
      title: 'Short name',
      description: 'Short label for the meeting point (e.g. "Main lot")',
      type: 'string',
    }),
    defineField({
      name: 'location',
      title: 'Location',
      description: 'Used to open Google Maps driving directions',
      type: 'geopoint',
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: {
      title: 'name',
      subtitle: 'location',
    },
    prepare({ title, subtitle }) {
      if (!subtitle || subtitle._type !== 'geopoint') {
        return { title };
      }
      return {
        title,
        subtitle: `${subtitle.lat.toFixed(5)}, ${subtitle.lng.toFixed(5)}`,
      };
    },
  },
});
