import sharp from 'sharp';
import { readFileSync, writeFileSync, unlinkSync } from 'fs';
import toIco from 'to-ico';

const svg = readFileSync('public/favicon.svg');

const sizes = [
  { size: 32, file: 'public/favicon-32.png' },
  { size: 180, file: 'public/apple-touch-icon.png' },
  { size: 192, file: 'public/icon-192.png' },
  { size: 512, file: 'public/icon-512.png' },
];

for (const { size, file } of sizes) {
  await sharp(svg, { density: 300 })
    .resize(size, size)
    .png()
    .toFile(file);
  console.log(`Generated: ${file} (${size}x${size})`);
}

const png32 = readFileSync('public/favicon-32.png');
const ico = await toIco([png32]);
writeFileSync('public/favicon.ico', ico);
console.log('Generated: public/favicon.ico (32x32)');

unlinkSync('public/favicon-32.png');
console.log('Cleaned up: public/favicon-32.png');
