// Fails if a picture in sites/ still has the details cameras hide in photos, such as where and
// when it was taken. The editor removes them; this catches pictures it couldn't convert, or that
// were added another way.
import { globSync, readFileSync } from 'node:fs';

const hidden = [
  /Exif\0\0/, // JPEG
  /eXIf(II|MM)/, // PNG
  /EXIF.{4}(II|MM|Exif)/s, // WebP
  /infe.{8}Exif/s, // HEIC and AVIF
  /<x:xmpmeta|ns\.adobe\.com\/xap/, // XMP, in any of them
];

const found = globSync('sites/**/*', { exclude: ['**/node_modules', '**/dist'] })
  .filter((file) => /\.(jpe?g|png|webp|avif|gif|hei[cf]|tiff?)$/i.test(file))
  .filter((file) => {
    const bytes = readFileSync(file, 'latin1');
    return hidden.some((pattern) => pattern.test(bytes));
  });

if (found.length) {
  console.error('These pictures still have hidden camera details, which may include a location:');
  for (const file of found) console.error(`  ${file}`);
  console.error('Add them through the editor, or remove the details with: exiftool -all= <file>');
  process.exit(1);
}
