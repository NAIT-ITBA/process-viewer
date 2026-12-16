'use strict';

const path = require('path');

const ThirdPartyLicenses = require('./scripts/third-party-licenses');

// The demo page: the plugin module inside a plain bpmn-js Modeler, without Camunda Desktop Modeler.
//   npm run dev         serves it at http://localhost:8087
//   npm run build:demo  builds it into site/ (published to GitHub Pages; see scripts/build-demo.js)
module.exports = (env, argv) => ({
  mode: argv.mode || 'development',
  entry: './demo/app.js',
  output: { path: path.resolve(__dirname, 'site'), filename: 'app.js', publicPath: 'auto', clean: true },
  devtool: argv.mode === 'production' ? false : 'cheap-module-source-map',
  module: {
    rules: [ { test: /\.bpmn$/, type: 'asset/source' } ]
  },
  // bpmn-js is large; the demo is a single page, so a big bundle is expected
  performance: { hints: false },
  plugins: [ new ThirdPartyLicenses() ],
  devServer: {
    port: 8087,
    open: false,
    static: [
      { directory: path.resolve(__dirname, 'demo'), publicPath: '/' },
      { directory: path.resolve(__dirname, 'style'), publicPath: '/style' },
      { directory: path.resolve(__dirname, 'node_modules/bpmn-js/dist/assets'), publicPath: '/bpmn-js' }
    ]
  }
});
