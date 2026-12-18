#!/bin/bash
set -eo pipefail
cd "$(dirname "$0")"
folder="${1:-build}"
mkdir -p "$folder" .module-cache
folder="$(cd "$folder" && pwd)"
if [[ -e "$folder/Shortwave.app" || -e "$folder/Shortwave-macOS.zip" ]]; then
  echo "Please choose a fresh build folder. Shortwave already exists in $folder." >&2
  exit 1
fi
# Sign the app on local storage before copying to a potentially cloud-managed folder.
stage="$(mktemp -d "${TMPDIR:-/tmp}/shortwave-build.XXXXXXXX")"
dest="$stage/Shortwave.app"
mkdir -p "$dest/Contents/MacOS" "$dest/Contents/Resources"
cp -X Info.plist "$dest/Contents/"
cp -RX Resources/ "$dest/Contents/Resources/"
cp -X Menu.pdf Shortwave.icns "$dest/Contents/Resources/"
args=()
if [[ "${2:-}" = "check" ]]; then
  plutil -replace CFBundleIdentifier -string local.shortwave.wallpaper.check "$dest/Contents/Info.plist"
  args=(-D VERIFY Checks.swift)
fi
xcrun swiftc -swift-version 5 -module-cache-path "$PWD/.module-cache" -O -target "$(uname -m)-apple-macosx13.0" \
  main.swift Desktop.swift Controller.swift Audio.swift Panel.swift "${args[@]}" -o "$dest/Contents/MacOS/Shortwave"
plutil -lint "$dest/Contents/Info.plist"
codesign --force --sign - --options runtime --timestamp=none "$dest"
codesign --verify --deep --strict --verbose=2 "$dest"
ditto -c -k --keepParent --norsrc --noextattr "$dest" "$folder/Shortwave-macOS.zip"
mv "$dest" "$folder/Shortwave.app"
rmdir "$stage"
echo "Built $folder/Shortwave.app and $folder/Shortwave-macOS.zip"
