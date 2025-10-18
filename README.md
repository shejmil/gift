# Surprise Gift for Soorya

A festive, mobile-first gift reveal site with animations, petals, curtains, and a congratulatory video.

## What’s included
- index.html: Structure for preloader, hero, CTA, reveal overlay, optional sections, footer
- css/styles.css: Rich Hindu wedding-inspired theme with red/gold, animations, responsive styles
- js/main.js: Flow control for preloader → curtains → video → redirect, petals canvas, wishes
- assets/images/motifs: Lightweight SVG motifs (mandala, lotus, diya, peacock, corners)
- assets/video: Put your background and congrats videos here (see names below)

## Configure
1. Place your videos in `assets/video/` with these names (or update JS constants):
   - Background loop: `background.mp4` (and/or `background.webm`)
   - Reveal video: `congrats.mp4` (and/or `congrats.webm`)
2. Set the redirect URL in `js/main.js`:
   - `const GIFT_URL = 'https://your-link-here';`
3. Optional poster fallback: set a JPG/PNG at `assets/images/motifs/mandala-bg-fallback.jpg` or update the `poster` attribute in `index.html`.

## How it works
- On load: Preloader shows a spinning mandala while videos lazy-attach. Once background video can play (or 2.5s passes), preloader fades.
- CTA: Clicking “Open Gift” opens curtains and triggers a petals burst, then reveals the video overlay.
- Video: Autoplays muted (mobile-compatible). When it ends, a Proceed button appears and auto-redirect runs after 2.5s.
- Wishes: Simple client-side list saved in memory (no backend) for quick demos.

## Performance
- Uses CSS transforms/opacity animations and requestAnimationFrame for smoothness.
- Modest particle count; respects `prefers-reduced-motion` to disable animations.
- Lazy loads video sources to avoid blocking first paint.

## Customize visual style
- Edit colors and spacing in `css/styles.css` (root variables up top).
- Swap SVGs under `assets/images/motifs/` for different motifs/patterns.
- Add images in Gallery or extend sections as needed.

## Run locally
Simply open `index.html` in a browser. For video autoplay and CORS safety, using a local server is recommended.

Optional: if you have Python installed:
```cmd
python -m http.server 8080
```
Then open http://localhost:8080

On Windows (PowerShell) you can also use:
```cmd
powershell -Command "Start-Process powershell -Verb runAs -ArgumentList 'python -m http.server 8080'"
```

## Troubleshooting
- If videos don’t autoplay: Ensure files exist and are reachable; browsers require muted + user interaction. Controls will show if autoplay fails.
- If redirect doesn’t happen: Set a valid `GIFT_URL` in JS.
- If performance dips on mobile: Reduce PETAL_COUNT in `js/main.js` and simplify background effects.
