'use strict';

const path = require('path');

const ThirdPartyLicenses = require('./scripts/third-party-licenses');

// Builds the plugin script the Modeler loads (see index.js)
module.exports = (env, argv) => ({
  mode: argv.mode || 'production',
  entry: './client/index.js',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: 'client.js'
  },
  devtool: argv.mode === 'development' ? 'cheap-module-source-map' : false,
  plugins: [ new ThirdPartyLicenses() ]
});
