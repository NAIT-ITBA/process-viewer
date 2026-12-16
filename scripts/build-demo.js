'use strict';

// Completes site/ after `webpack --config webpack.demo.config.js` has written site/app.js:
// copies the page, the plugin styles and the bpmn-js styles, laid out as the dev server serves them.
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const site = path.join(root, 'site');
const copy = (from, to) => fs.cpSync(path.join(root, from), path.join(site, to), { recursive: true });

copy('demo/index.html', 'index.html');
copy('demo/demo.css', 'demo.css');
copy('style', 'style');
copy('node_modules/bpmn-js/dist/assets', 'bpmn-js');
fs.writeFileSync(path.join(site, '.nojekyll'), '');

console.log('Demo built in site/');
