import * as fs from 'fs';

async function scrape() {
  const res = await fetch('https://jemiglam.free.laravel.cloud/');
  const text = await res.text();
  const hexColors = text.match(/#[0-9a-fA-F]{3,8}/g);
  console.log("Hex colors:", Array.from(new Set(hexColors)));
  fs.writeFileSync('site.html', text);
}

scrape();
