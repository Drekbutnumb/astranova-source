// Run this with: node fix-encoding.js
const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src/app/components/globe/extreme-globe.component.ts');

console.log('Reading file...');
let content = fs.readFileSync(filePath, 'utf8');

console.log('Fixing HTML entities...');
content = content
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
  .replace(/&amp;/g, '&')
  .replace(/&quot;/g, '"')
  .replace(/&#39;/g, "'");

console.log('Writing fixed file...');
fs.writeFileSync(filePath, content, 'utf8');

console.log('Done! File has been fixed.');
