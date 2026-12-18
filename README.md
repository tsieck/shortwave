# Shortwave

An ASCII radio for your Mac desktop. Tune through four imaginary broadcasts on a glowing dial. The radio mixes locally synthesized music and static, so it works offline without an antenna or a streaming service.

![Amber shortwave radio dial, walnut cabinet and a green waveform beside a reading lamp at night.](docs/shortwave.png)

**[Download Shortwave for Mac](https://github.com/tsieck/shortwave/releases/latest/download/Shortwave-macOS.zip)** · [20-second preview with sound](https://github.com/tsieck/shortwave/releases/download/v1.0.0/Shortwave-Preview.mp4) · [Release notes](https://github.com/tsieck/shortwave/releases/latest)

## Get started

The download runs on **Apple silicon Macs with macOS 13 or later**. It’s signed with Developer ID and notarized by Apple. The notarization ticket is included for offline verification.

Unzip the download and move **Shortwave.app** to Applications. macOS may ask you to [confirm the first launch](https://support.apple.com/en-us/102445).

Open Shortwave and click the **radio icon** in the menu bar. If the icon is hidden, open the app again from Finder to bring up the controls. Sound starts on first launch.

## Tune the radio

Drag **Tuning** from 5.00 to 15.00 MHz, or click a station name to tune directly. Lumen plays on first launch. As you move away from a station, the broadcast fades into static.

| Preset | Frequency | What you’ll hear |
| --- | --- | --- |
| Kestrel | 6.00 MHz | A polar beacon repeating its call sign through the wind |
| Lumen | 8.60 MHz | A late-night piano trio with brushed drums |
| Bruma | 11.30 MHz | Wooden keys and bass in three beats over the tide |
| Orison | 14.00 MHz | Long, choir-like harmonies and distant bells |

Use **Broadcast** for the station volume and **Airwaves** for the background static. Set Airwaves to zero and select a preset for a clear signal.

## Wallpaper and sound

- Adjust **Brightness** to make desktop icons easier to read. The wallpaper lets clicks pass through to Finder.
- Pause the picture with the button on the preview, or turn off **Live wallpaper** to keep only the sound. **Sound** mutes or restores the mix without changing the picture.
- In **Settings**, choose Coarse, Balanced or Fine ASCII detail. Turn off **All displays** to use just the main screen. **Open at login** is optional and starts off.
- The scene normally runs at 30 fps. **Save energy at 15 fps** or macOS Low Power Mode reduces the frame rate. Rendering pauses when the scene is fully covered and the controls are closed.

Shortwave saves your settings locally. Right-click the menu bar icon for quick controls. **Quit Shortwave** stops playback and removes the scene. Your system wallpaper stays unchanged.

## Build on a Mac

Use Xcode or its Command Line Tools for the Swift compiler and macOS SDK. After cloning, the included artwork and sound files let you build offline.

```sh
git clone https://github.com/tsieck/shortwave.git
cd shortwave
./build.sh build
open "build/Shortwave.app"
```

The script builds for the current Mac architecture, applies an ad hoc signature for local use, and creates `build/Shortwave-macOS.zip` alongside the app. Use a fresh output folder for another build, such as `./build.sh build/next`.

Public releases go through a separate [signing and notarization process](docs/releasing.md).

## Edit the scene and sound

`Scene/art.js` draws the radio. `Sound/render.mjs` synthesizes the four broadcasts and static. The native mixer in `Audio.swift` follows your tuning position. The WebGL shader in `Scene/glyphs.glsl` converts the scene to ASCII.

Regenerate only the assets you changed, then rebuild the app. The first two commands need Node.js. No additional packages are required.

- `node Scene/build.mjs` rebuilds `Resources/Scene.html`. Open it in a browser to preview the picture.
- `node Sound/render.mjs` regenerates the stereo files in `Resources/audio/`.
- `swift Icon.swift` redraws the app icon and menu bar symbol.

## Native checks

Quit Shortwave and run these commands in a logged-in Mac desktop session from the source folder.

```sh
./build.sh checks check
mkdir -p captures
cd captures
"../checks/Shortwave.app/Contents/MacOS/Shortwave" --verify-wallpaper
```

The diagnostic app uses separate settings, opens the controls and plays quiet audio. It checks the desktop view, preview, animation, tuning, brightness, pause and audio controls. It writes snapshots of its own scene and controls into `captures/`, prints its results and exits automatically.
