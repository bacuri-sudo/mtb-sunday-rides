import type { StructureResolver } from 'sanity/structure';

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Content')
    .items([
      S.listItem()
        .title('Upcoming rides')
        .child(
          S.documentList()
            .title('Upcoming rides')
            .filter('_type == "ride" && date >= now() && status == "scheduled"')
            .defaultOrdering([{ field: 'date', direction: 'asc' }])
        ),
      S.divider(),
      S.documentTypeListItem('ride').title('All Sunday rides'),
      S.documentTypeListItem('trail').title('Trails'),
      S.documentTypeListItem('meetingPoint').title('Meeting points'),
    ]);
