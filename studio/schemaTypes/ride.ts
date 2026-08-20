import { defineField, defineType } from 'sanity';

export const rideStatusOptions = [
  { title: 'Scheduled', value: 'scheduled' },
  { title: 'Cancelled', value: 'cancelled' },
] as const;

export const ride = defineType({
  name: 'ride',
  title: 'Sunday ride',
  type: 'document',
  description: 'A scheduled group ride on a specific date. Managed only in the CMS.',
  fields: [
    defineField({
      name: 'date',
      title: 'Ride date',
      type: 'date',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'trail',
      title: 'Trail',
      type: 'reference',
      to: [{ type: 'trail' }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      options: { list: rideStatusOptions, layout: 'radio' },
      initialValue: 'scheduled',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'notes',
      title: 'Notes',
      description: 'Optional info for riders (meeting time, weather, etc.)',
      type: 'text',
      rows: 3,
    }),
  ],
  orderings: [
    {
      title: 'Date, newest first',
      name: 'dateDesc',
      by: [{ field: 'date', direction: 'desc' }],
    },
    {
      title: 'Date, oldest first',
      name: 'dateAsc',
      by: [{ field: 'date', direction: 'asc' }],
    },
  ],
  preview: {
    select: {
      date: 'date',
      trailName: 'trail.name',
      status: 'status',
    },
    prepare({ date, trailName, status }) {
      const [year, month, day] = (date ?? '').slice(0, 10).split('-').map(Number);
      const formattedDate = date
        ? new Date(year, month - 1, day).toLocaleDateString(undefined, {
            dateStyle: 'medium',
          })
        : 'No date';
      return {
        title: trailName || 'Trail not set',
        subtitle: `${formattedDate}${status === 'cancelled' ? ' · Cancelled' : ''}`,
      };
    },
  },
});
