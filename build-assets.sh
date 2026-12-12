#!/bin/bash
# Rode após editar CSS ou js/main.js. Gera os arquivos menores e atualiza o cache.
set -euo pipefail
cd "$(dirname "$0")"

npx --yes lightningcss-cli --minify --bundle css/styles.css -o css/app.min.css
npx --yes terser js/main.js --compress --mangle --output js/main.min.js

# A versão muda com o conteúdo: visitantes recebem as atualizações mesmo com cache longo.
node <<'NODE'
const fs = require('node:fs');
const crypto = require('node:crypto');
let html = fs.readFileSync('index.html', 'utf8');
for (const [path, pattern] of [
  ['css/app.min.css', /css\/app\.min\.css(?:\?v=[^"\s]+)?/g],
  ['js/main.min.js', /js\/main(?:\.min)?\.js(?:\?v=[^"\s]+)?/g],
  ['js/vendor/gsap.min.js', /js\/vendor\/gsap\.min\.js(?:\?v=[^"\s]+)?/g]
]) {
  const version = crypto.createHash('sha256').update(fs.readFileSync(path)).digest('hex').slice(0, 12);
  html = html.replace(pattern, `${path}?v=${version}`);
}
fs.writeFileSync('index.html', html);
NODE
