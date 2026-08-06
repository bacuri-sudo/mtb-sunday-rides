import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { visionTool } from '@sanity/vision';
import {
  dashboardTool,
  projectInfoWidget,
  projectUsersWidget,
} from '@sanity/dashboard';
import { documentListWidget } from 'sanity-plugin-dashboard-widget-document-list';

import { schemaTypes } from './schemaTypes';
import { structure } from './structure';

const projectId = process.env.SANITY_STUDIO_PROJECT_ID!;
const dataset = process.env.SANITY_STUDIO_DATASET || 'production';

export default defineConfig({
  name: 'mtb-sunday-rides',
  title: 'MTB Sunday Rides',
  projectId,
  dataset,
  plugins: [
    dashboardTool({
      widgets: [
        documentListWidget({
          title: 'Upcoming rides',
          types: ['ride'],
          order: 'date asc',
          limit: 5,
          showCreateButton: true,
          createButtonText: 'Schedule a ride',
          layout: { width: 'medium' },
        }),
        documentListWidget({
          title: 'Recently edited trails',
          types: ['trail'],
          order: '_updatedAt desc',
          limit: 5,
          showCreateButton: true,
          createButtonText: 'Add a trail',
          layout: { width: 'medium' },
        }),
        projectInfoWidget({ layout: { width: 'small' } }),
        projectUsersWidget({ layout: { width: 'small' } }),
      ],
    }),
    structureTool({ structure }),
    visionTool(),
  ],
  schema: {
    types: schemaTypes,
  },
});
