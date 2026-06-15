# Snake

A classic Snake game built with vanilla HTML, CSS, and JavaScript. No build step, no dependencies — just open and play.

**Live demo:** [colto57.github.io/snake-game](https://colto57.github.io/snake-game)

## Play

| Action | Keys |
|--------|------|
| Move | Arrow keys or WASD |
| Pause / Resume | Space |
| Restart | R |

On mobile, use the on-screen D-pad or swipe on the game board.

## Run locally

Clone the repo and open `index.html` in your browser, or serve the folder with any static server:

```bash
git clone https://github.com/colto57/snake-game.git
cd snake-game
npx serve .
```

## Deploy to GitHub Pages

1. Push this repo to `colto57/snake-game` on GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Choose the `main` branch and `/ (root)` folder.
5. Save — your game will be live at `https://colto57.github.io/snake-game/`.

## Features

- Score tracking with persistent high score (localStorage)
- Speed increases every 50 points
- Pause, resume, and restart
- Keyboard and touch controls
- Responsive layout for desktop and mobile

## License

MIT
