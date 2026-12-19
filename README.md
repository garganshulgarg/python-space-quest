# Bit's Python Quest

A Python game for children who know a little block coding. They type real Python on a tablet, a 3D robot
acts it out, and a "Bug Buddy" turns mistakes into small puzzles. The last planet lights up an ESP32-S3.

**Play:** https://garganshulgarg.github.io/python-space-quest/

On a tablet, open the link and choose **Add to Home screen**. After the first visit it also works offline.

## The journey

| Planet | Learns |
|---|---|
| Hello Planet | `print`, quotes, sums |
| Moon Walk | commands, turning, `move(4)` |
| Memory Nebula | variables, `input` |
| Loop Galaxy | `for` loops |
| Choice Comet | `if` / `elif` / `else`, `while` |
| Circuit City | `machine.Pin`, `sleep` on a simulated ESP32-S3 |

## For grown-ups

**Unlocking.** A mission opens when the one before it is solved. A planet opens when the previous planet has
6 of its 9 stars. Each mission gives one star for solving it, one for using no hints and one for the bonus.
Looking at the answer limits that try to one star.

**Grown-ups button** (on the map): unlocks everything or erases progress.

**Privacy.** No accounts, tracking or server. The child's name, stars and code stay in the browser on the
device. Clearing the browser's site data erases them.

**Python.** The app runs [MicroPython](https://micropython.org) in the browser, the same language that runs on
the ESP32-S3. It differs from desktop Python in a few places, and error messages are shorter.

## Moving to the real board

Circuit City uses the standard MicroPython names, with green on GPIO 4 and red on GPIO 6 (each LED with its
own resistor). To try it for real, install MicroPython for your exact ESP32-S3 module from micropython.org,
then copy the code across with [Thonny](https://thonny.org) on a computer. This **replaces** whatever firmware
is on the board. These lessons have been run in the simulator only, not yet on hardware.

## Work on it

```bash
npm start     # http://localhost:8080
npm test      # runs every lesson's solution through MicroPython (Node 22+)
```

No build step and nothing to install. Pushing to `main` runs the tests and publishes the site.

To add a planet, copy a file in `src/curriculum/`, add it to `src/curriculum/index.js`, and list the file in
`sw.js`. A mission is a small object: story, lesson card, map, starter code, three hints, a solution and a
`check` function. The tests confirm that each solution passes and each starter does not.

## Ideas for later

Button Base (`Pin.IN`), Sensor Station (a motion radar), Wi-Fi Wonderland, functions (`def`) and lists.

## Credits

[MicroPython](https://github.com/micropython/micropython) and [three.js](https://threejs.org), both MIT. Their
licences are in `vendor/`.
