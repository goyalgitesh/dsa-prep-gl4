#!/usr/bin/env bash
# Install only the two licensed variable web fonts from a pinned official release.
set -euo pipefail
out="$(realpath "$1")"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
(
  cd "$tmp"
  npm pack geist@1.9.2 --ignore-scripts --silent
  tar -xzf geist-1.9.2.tgz
)
mkdir -p "$out/assets/fonts"
for name in Geist-Variable.woff2 GeistMono-Variable.woff2; do
  src="$(find "$tmp/package/dist/fonts" -name "$name" -type f -print -quit)"
  test -n "$src"
  install -m 0644 "$src" "$out/assets/fonts/$name"
done
license="$(find "$tmp/package" -maxdepth 2 -type f \( -iname 'license' -o -iname 'license.txt' -o -iname 'ofl.txt' -o -iname 'license.md' \) -print -quit)"
test -n "$license"
install -m 0644 "$license" "$out/assets/fonts/LICENSE-Geist.txt"
echo 'Installed Geist Sans and Geist Mono variable fonts (geist@1.9.2).'
