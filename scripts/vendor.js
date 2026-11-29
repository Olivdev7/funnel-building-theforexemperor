/**
 * Copie les bibliothèques (GSAP, AOS, Hover.css) depuis node_modules vers assets/vendor
 * et génère assets/js/icons.js avec uniquement les icônes Hugeicons utilisées.
 * Usage : npm run vendor  (à relancer après une mise à jour des paquets ou l'ajout d'une icône)
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const nm = (p) => path.join(root, 'node_modules', p);
const vendorDir = path.join(root, 'assets', 'vendor');
fs.mkdirSync(vendorDir, { recursive: true });

const files = {
  'gsap.min.js': 'gsap/dist/gsap.min.js',
  'ScrollTrigger.min.js': 'gsap/dist/ScrollTrigger.min.js',
  'SplitText.min.js': 'gsap/dist/SplitText.min.js',
  'aos.js': 'aos/dist/aos.js',
  'aos.css': 'aos/dist/aos.css',
  'hover-min.css': 'hover.css/css/hover-min.css',
};
for (const [out, src] of Object.entries(files)) {
  fs.copyFileSync(nm(src), path.join(vendorDir, out));
  console.log('copié  ', out);
}

// clé utilisée dans le HTML (data-icon="...")  ->  nom du fichier Hugeicons
const icons = {
  whatsapp: 'WhatsappIcon',
  'arrow-right': 'ArrowRight01Icon',
  'arrow-down': 'ArrowDown01Icon',
  'chart-increase': 'ChartIncreaseIcon',
  'trade-up': 'TradeUpIcon',
  'user-group': 'UserGroupIcon',
  'user-multiple': 'UserMultiple02Icon',
  globe: 'Globe02Icon',
  award: 'Award01Icon',
  'book-open': 'BookOpen01Icon',
  'shield-user': 'ShieldUserIcon',
  'security-check': 'SecurityCheckIcon',
  analytics: 'Analytics01Icon',
  'chart-line': 'ChartLineData01Icon',
  mentor: 'MentorIcon',
  target: 'Target02Icon',
  mortarboard: 'Mortarboard02Icon',
  agreement: 'Agreement02Icon',
  quote: 'QuoteDownIcon',
  add: 'Add01Icon',
  call: 'Call02Icon',
  mail: 'Mail01Icon',
  youtube: 'YoutubeIcon',
  facebook: 'Facebook01Icon',
  x: 'NewTwitterIcon',
  telegram: 'TelegramIcon',
  alert: 'Alert02Icon',
  tick: 'Tick02Icon',
  crown: 'CrownIcon',
  menu: 'Menu01Icon',
  cancel: 'Cancel01Icon',
  star: 'StarIcon',
  chess: 'Chess01Icon',
  rocket: 'Rocket01Icon',
  clock: 'Clock01Icon',
  coins: 'Coins01Icon',
  sun: 'Sun03Icon',
  moon: 'Moon02Icon',
};

const data = {};
for (const [key, file] of Object.entries(icons)) {
  let mod = require(nm(`@hugeicons/core-free-icons/dist/cjs/${file}.js`));
  if (mod && mod.default) mod = mod.default;
  data[key] = mod.map(([tag, attrs]) => {
    const { key: _k, ...rest } = attrs;
    return [tag, rest];
  });
}
const out = path.join(root, 'assets', 'js', 'icons.js');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(
  out,
  `/* Généré par scripts/vendor.js à partir de @hugeicons/core-free-icons — ne pas éditer à la main */\nwindow.HUGEICONS = ${JSON.stringify(data)};\n`
);
console.log(`icônes  ${Object.keys(data).length} -> assets/js/icons.js`);
