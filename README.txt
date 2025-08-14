# Market Bias Scanner (Static)

Drop these files into a GitHub repo and enable **GitHub Pages** on the `main` branch (root). No npm, no build.

**What it does**
- Moving ticker banner with live example setups
- Form with dropdowns for RSI, MACD, Stochastic, VWAP, Candle, Volume, and Price context
- One click returns Bull / Bear / Mixed, confidence, scores, and reasoning notes
- Recent checks history

**How to deploy**
1. Create a new repo on GitHub.
2. Upload `index.html`, `styles.css`, `app.js`.
3. Settings → Pages → Build and deployment → Source: **Deploy from a branch**; Branch: `main` (root).
4. Open the public URL GitHub shows you.

**Customize**
- Edit `tickerItems()` in `app.js` to change examples.
- Scoring mirrors the CSV/PDF playbook you generated. Adjust weights if you want a spicier model.
