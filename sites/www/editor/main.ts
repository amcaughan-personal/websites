// The editor at /admin/: Sveltia CMS, which runs entirely in the browser and saves to GitHub.
// Saving opens a pull request; publishing merges it, and the publish workflow does the rest.
import CMS from '@sveltia/cms';
import { sections } from '../src/sections';

CMS.init({
  config: {
    load_config_file: false,
    app_title: 'Editor',
    site_url: location.origin,
    backend: {
      name: 'github',
      repo: 'amcaughan-personal/websites',
      branch: 'main',
      auth_methods: ['token'],
      squash_merges: true, // main doesn't take merge commits
    },
    publish_mode: { type: 'editorial_workflow', stages: ['draft', 'pending_publish'] },
    media_folder: 'sites/www/public/images',
    public_folder: '/images',
    media_libraries: {
      default: {
        config: {
          max_file_size: 20_000_000,
          slugify_filename: true, // "My Photo" becomes my-photo
          // Also removes what phones hide in photos, such as where they were taken. That has to
          // happen before upload, because the repo is public. scripts/check-photos.mjs checks.
          transformations: { raster_image: { format: 'webp', quality: 85, width: 2048, height: 2048 } },
        },
      },
      stock_assets: false,
      image_creation: false,
    },
    output: { omit_empty_optional_fields: true },
    // The fields must match src/content.config.ts, which checks every post when the site is built.
    collections: [
      {
        name: 'posts',
        label: 'Posts',
        label_singular: 'Post',
        folder: 'sites/www/src/content/posts',
        path: '{{slug}}/index', // a folder per post, with its pictures beside it
        media_folder: '',
        public_folder: '',
        create: true,
        summary: '{{title}} ({{section}}, {{date}})',
        sortable_fields: { fields: ['date', 'title'], default: { field: 'date', direction: 'descending' } },
        editor: { preview: false, second_pane: false },
        preview_path: 'posts/{{slug}}/',
        fields: [
          {
            name: 'section',
            label: 'Section',
            widget: 'select',
            options: Object.entries(sections).map(([value, { title }]) => ({ label: title, value })),
          },
          { name: 'title', label: 'Title', required: false, hint: 'A quick thought can go without.' },
          { name: 'body', label: 'Post', widget: 'markdown' },
          { name: 'date', label: 'Date', widget: 'datetime', format: 'YYYY-MM-DD', time_format: false, default: '{{now}}' },
          { name: 'summary', label: 'Summary', required: false, hint: 'One line, shown in the lists.' },
          { name: 'creator', label: 'Artist, director or author', required: false, hint: 'For reviews.' },
          { name: 'year', label: 'Year it came out', widget: 'number', value_type: 'int', required: false },
          { name: 'rating', label: 'Rating out of 5', widget: 'number', value_type: 'float', min: 0, max: 5, step: 0.5, required: false },
          { name: 'cover', label: 'Cover picture', widget: 'image', required: false },
        ],
      },
    ],
  },
});
