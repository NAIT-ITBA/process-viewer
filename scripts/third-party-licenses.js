'use strict';

// Webpack plugin: emits THIRD-PARTY-LICENSES.txt next to the bundle, holding the licence text of
// every npm package that ended up in it. The minifier drops most licence comments, and MIT-style
// licences (bpmn-js included) require their notice to travel with the code.
const fs = require('fs');
const path = require('path');

const LICENSE_FILES = /^(licen[sc]e|copying|notice)(\.|$)/i;

// The package folder directly under the last node_modules in the path (node_modules/x or
// node_modules/@scope/x). Packages such as preact keep sub-package.json files deeper in; skip those.
function packageRoot(file) {
  const parts = file.split(path.sep);
  const i = parts.lastIndexOf('node_modules');
  if (i < 0) return null;
  const depth = parts[i + 1].startsWith('@') ? 3 : 2;
  const dir = parts.slice(0, i + depth).join(path.sep);
  const pkg = path.join(dir, 'package.json');
  return fs.existsSync(pkg) ? { dir, json: JSON.parse(fs.readFileSync(pkg, 'utf8')) } : null;
}

module.exports = class ThirdPartyLicenses {
  apply(compiler) {
    const { RawSource } = compiler.webpack.sources;
    compiler.hooks.thisCompilation.tap('ThirdPartyLicenses', compilation => {
      compilation.hooks.processAssets.tap(
        { name: 'ThirdPartyLicenses', stage: compiler.webpack.Compilation.PROCESS_ASSETS_STAGE_ADDITIONAL },
        () => {
          const pkgs = new Map();
          for (const module of compilation.modules) {
            const files = module.modules ? module.modules.map(m => m.resource) : [ module.resource ];
            for (const file of files) {
              if (!file || !file.includes(`${path.sep}node_modules${path.sep}`)) continue;
              const root = packageRoot(file);
              if (root && !pkgs.has(root.json.name)) pkgs.set(root.json.name, root);
            }
          }
          const sections = [ ...pkgs.values() ]
            .sort((a, b) => a.json.name.localeCompare(b.json.name))
            .map(({ dir, json }) => {
              const files = fs.readdirSync(dir).filter(f => LICENSE_FILES.test(f));
              const text = files.map(f => fs.readFileSync(path.join(dir, f), 'utf8').trim()).join('\n\n')
                || `License: ${json.license || 'see package'}`;
              return `${json.name}@${json.version} (${json.license || 'see licence text'})\n${'-'.repeat(60)}\n${text}`;
            });
          const header = 'Third-party software bundled in this file, with its licence terms.\n\n';
          compilation.emitAsset('THIRD-PARTY-LICENSES.txt', new RawSource(header + sections.join('\n\n\n') + '\n'));
        });
    });
  }
};
