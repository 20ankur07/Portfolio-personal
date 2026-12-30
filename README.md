# Ankur Giri, portfolio

**Live site: [20ankur07.github.io/Portfolio-personal](https://20ankur07.github.io/Portfolio-personal/)**

## Every design

| Design | Live link |
|---|---|
| **Current: scroll through the room, real 911 Turbo S** | https://20ankur07.github.io/Portfolio-personal/ |
| 3. The living computer | https://20ankur07.github.io/Portfolio-personal/versions/3-computer/ |
| 2. The scroll film | https://20ankur07.github.io/Portfolio-personal/versions/2-scroll-film/ |
| 1. The clickable room | https://20ankur07.github.io/Portfolio-personal/versions/1-room/ |

The older designs live in `versions/` as they were, and are hidden from search engines.

A computer in a dark room, built with three.js. Click it and the screen becomes a desktop: work, skills, music, travel and a 911. No build step: open `index.html` in a browser.

- `content.js`: all the text, links and project details
- `swarm.js`: the living wallpaper (mountains and particles, drawn on the graphics card)
- `room.js`: the 3D scene
- `room-lite.js`: a CSS 3D room for browsers where WebGL is blocked
- `porsche.js`, `porsche-model.js`, `car.js`: the car, its garage and the drive. The model is [Porsche 911 with interior](https://sketchfab.com/3d-models/porsche-911-with-interior-877b1bc1739f4a2bb65d62fd7ffd9f75) by n.brizitskaya, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), simplified, compressed and split into moving parts. `car-light.webp` holds pictures of it for `room-lite.js`
- `clips.js`: the dashboard clips
- `music.js`: the music player
- `zoom.js`: keeps everything sharp when someone zooms in
- `journey.js`: the scroll journey from the computer to everything in the room
- `app.js`: the desktop, windows, demos and the plain version
- `vendor/`: three.js r147 (MIT licence)
