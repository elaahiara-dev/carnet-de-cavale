#!/usr/bin/env bash
# Prépare le dossier www/ (l'appli web embarquée dans l'appli iOS) à partir de src/.
# Utilisé par Codemagic et par la CI GitHub. Il faut avoir lancé « npm install » avant.
set -euo pipefail
cd "$(dirname "$0")/.."

rm -rf www && mkdir -p www/fonts www/licences
cp src/index.html www/index.html
cp src/app.css www/app.css

# Polices embarquées : l'appli ne se connecte à aucun serveur.
ok=1
for spec in "anton:Anton:400" "inter:Inter:400" "inter:Inter:500" "inter:Inter:600" "inter:Inter:700" "inter:Inter:800"; do
  pkg=${spec%%:*}; rest=${spec#*:}; fam=${rest%%:*}; w=${rest#*:}
  f=$(find "node_modules/@fontsource/$pkg" -name "$pkg-latin-$w-normal.woff2" 2>/dev/null | head -n 1 || true)
  if [ -z "$f" ]; then ok=0; break; fi
  cp "$f" "www/fonts/$pkg-$w.woff2"
  printf "@font-face{font-family:'%s';font-style:normal;font-weight:%s;font-display:swap;src:url('%s-%s.woff2') format('woff2')}\n" "$fam" "$w" "$pkg" "$w" >> www/fonts/fonts.css
done
if [ "$ok" = "1" ]; then
  perl -0pi -e 's#<link rel="preconnect"[^>]*>\s*##g; s#<link href="https://fonts\.googleapis\.com[^>]*>#<link rel="stylesheet" href="fonts/fonts.css">#' www/index.html
  echo "Polices intégrées dans l'appli."
else
  rm -rf www/fonts
  perl -0pi -e 's#<link rel="preconnect"[^>]*>\s*##g; s#<link href="https://fonts\.googleapis\.com[^>]*>\s*##' www/index.html
  echo "Polices introuvables : l'appli utilisera les polices du système."
fi

# Stockage natif (UserDefaults) pour que la progression ne soit jamais effacée par iOS.
cp node_modules/@capacitor/core/dist/capacitor.js www/capacitor.js
cp node_modules/@capacitor/preferences/dist/plugin.js www/preferences.js
perl -0pi -e 's#</head>#<script src="capacitor.js"></script>\n<script src="preferences.js"></script>\n</head>#' www/index.html
grep -q 'preferences.js' www/index.html || { echo "Erreur : scripts de stockage non ajoutés."; exit 1; }
grep -q 'fonts.googleapis' www/index.html && { echo "Erreur : il reste un lien vers Google Fonts."; exit 1; }

# Textes des licences des logiciels libres embarqués.
for pkg in @capacitor/core @capacitor/ios @capacitor/preferences @fontsource/inter @fontsource/anton; do
  for lic in LICENSE LICENSE.md LICENSE.txt; do
    if [ -f "node_modules/$pkg/$lic" ]; then cp "node_modules/$pkg/$lic" "www/licences/$(echo "$pkg" | tr '/@' '-_')-licence.txt"; break; fi
  done
done
ls www www/licences
