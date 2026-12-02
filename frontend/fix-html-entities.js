const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src/app/components/globe/extreme-globe.component.ts');

console.log('Reading file...');
let content = fs.readFileSync(filePath, 'utf8');

console.log('Replacing HTML entities...');
// Replace all HTML entities with proper characters
content = content.replace(/&lt;/g, '<');
content = content.replace(/&gt;/g, '>');
content = content.replace(/&amp;/g, '&');
content = content.replace(/&quot;/g, '"');
content = content.replace(/&#39;/g, "'");
content = content.replace(/&apos;/g, "'");

console.log('Writing fixed file...');
fs.writeFileSync(filePath, content, 'utf8');

console.log('Done! HTML entities have been replaced.');
