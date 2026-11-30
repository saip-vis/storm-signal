import { mkdir, cp, readdir } from 'node:fs/promises';
await mkdir('dist/vendor',{recursive:true});
await cp('frontend','dist',{recursive:true});
await mkdir('dist/map',{recursive:true});
await cp('frontend/index.html','dist/map/index.html');
await cp('dist/home/index.html','dist/index.html');
for(const name of await readdir('node_modules/maplibre-gl/dist'))if(name.endsWith('.mjs')||name.endsWith('.css'))await cp(`node_modules/maplibre-gl/dist/${name}`,`dist/vendor/${name}`);
console.log('Homepage, Richardson map and MapLibre assets built to dist/. Serve through the Node backend for API access.');
