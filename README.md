# The Last Player

A pixel art mystery horror game, and the website it lives in. **Made by ANAS.**

It is Saturday, 11:59. It has been for a while.

## Put it online with GitHub Pages

1. Create a repository on GitHub.
2. Upload **everything in this folder**, keeping the folders as they are: `index.html`, `game.html`, `404.html`, `README.md`, `.nojekyll` and the whole `assets` folder.
3. Open **Settings > Pages**, choose **Deploy from a branch**, pick `main` and `/ (root)`, and save.
4. After a minute or two the site is at `https://YOUR-NAME.github.io/YOUR-REPOSITORY/`.

Every path is relative, so it works under any repository name. There is nothing to install or build.
`.nojekyll` can be hidden on your computer. The site still works without it.

## Try it on your computer

Double-click `index.html`.

## Controls

| Key | Does |
| --- | --- |
| WASD or arrows | Walk |
| Shift | Run |
| Space | Jump |
| E or Enter | Talk, open, pick up, next line |
| Q or Tab | Bag: to-do list, items, people, notes, awards |
| M | Mute |
| Esc or P | Pause and settings |

A gamepad works too, and phones get buttons on the screen.

## What is in the folder

    index.html           the website
    game.html            the game
    404.html             the page for wrong addresses
    assets/css           one stylesheet each for the site and the game
    assets/fonts         four small web fonts
    assets/img           icon and share picture
    assets/video         five short recordings of the game, for the television on the website
    assets/js            the engine, the town, the people, the machines, the story

The website and the game share the same drawing and sound code, so if you repaint a building in
`assets/js/buildings.js` it changes in both.

## Credits

Game, story and website: **ANAS**

Lettering: Caprasimo and DM Mono, both under the SIL Open Font License 1.1. The licences are in
`assets/fonts`. The pixel lettering was made for this game.

## Optional: the picture in shared links

WhatsApp, Discord and the like only show the preview picture if its address is complete. Once the site
is online, open `index.html`, find `assets/img/share.png` near the top, and put your full address in
front of it: `https://YOUR-NAME.github.io/YOUR-REPOSITORY/assets/img/share.png`.
