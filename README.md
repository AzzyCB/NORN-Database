# God Eater Database

An unofficial reference for God Eater. Each game has a separate address under one GitHub Pages project.

| Path | Game | Status |
| --- | --- | --- |
| `./` | Game selector | Available |
| `./ger/` | God Eater Resurrection | Research build 0.68 |
| `./ge2rb/` | God Eater 2 Rage Burst | Placeholder |

## AI Disclosure

OpenAI’s ChatGPT assisted with programming, game data extraction, reverse engineering, and analysis. The project maintainer performed gameplay tests manually and used the results to check the findings. Some findings remain provisional and may change as testing continues.

## Publishing

Upload the extracted contents so that `index.html`, `ger/` and `ge2rb/` are at the repository root. In **Settings → Pages**, choose **Deploy from a branch**, select **main** and **/ (root)**, and save. No installation or build is required.

## Local preview

Run `python -m http.server 8000` from this directory and open http://localhost:8000/ in your browser. The database loads its data over HTTP.

## Updates

Keep the root selector and the game folders separate. To update one game, replace only its folder contents. Keep links and fetch paths relative. Each game should use its own browser storage keys for filters. Resurrection includes research estimates and gameplay observations. See **Data coverage & sources** inside the app.

Game names and trademarks belong to their respective owners. This fan project has no official affiliation.
