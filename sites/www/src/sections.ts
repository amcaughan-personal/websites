// The site's sections. Add one here and its page, its feed and its link on every page follow.
export const sections = {
  albums: { title: 'Album reviews', description: 'Records I listened to, and what I made of them.' },
  movies: { title: 'Movie reviews', description: 'Films I watched, good and bad.' },
  books: { title: 'Book reviews', description: 'Books I finished, and a few I gave up on.' },
  thoughts: { title: 'Random thoughts', description: 'Everything that fits nowhere else.' },
} as const;

export type Section = keyof typeof sections;
export const sectionIds = Object.keys(sections) as [Section, ...Section[]];
