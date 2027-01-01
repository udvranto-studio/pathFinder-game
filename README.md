<div align="center">

<img src="assets/hero-banner.jpg" alt="PathFinder — 3D Isometric Coastal Route Puzzle Game Key Art" width="100%" />

<br />

<h3><em>Connect. Think. Complete.</em></h3>

<p>
  <strong>Guide a sea turtle across sunlit coastal grids, thread every glowing amber checkpoint, dodge striped reef blockers, and dive into the open sea before the tide clock runs out.</strong>
</p>

<p>
  <img src="https://img.shields.io/badge/CAMPAIGN-70_LEVELS-0e6970?style=for-the-badge&labelColor=062c36" alt="70 Campaign Levels" />
  <img src="https://img.shields.io/badge/CHAPTERS-6_CHAPTERS-138078?style=for-the-badge&labelColor=062c36" alt="6 Chapters" />
  <img src="https://img.shields.io/badge/DAILY_PUZZLE-8x_SYMMETRY-e47a57?style=for-the-badge&labelColor=062c36" alt="Daily Puzzle" />
  <img src="https://img.shields.io/badge/AUDIO-WEB_AUDIO_SYNTH-bf6a22?style=for-the-badge&labelColor=062c36" alt="Web Audio Synth" />
  <img src="https://img.shields.io/badge/STACK-VANILLA_HTML%20%C2%B7%20CSS%20%C2%B7%20JS-35a37d?style=for-the-badge&labelColor=062c36" alt="Vanilla HTML CSS JS" />
  <img src="https://img.shields.io/badge/MODE-100%25_OFFLINE-176c7e?style=for-the-badge&labelColor=062c36" alt="100% Offline" />
</p>

<p>
  <a href="#quest"><strong>🐢 The Quest</strong></a>
  &nbsp;·&nbsp;
  <a href="#codex"><strong>💎 Tile Codex &amp; Stars</strong></a>
  &nbsp;·&nbsp;
  <a href="#campaign"><strong>🗺️ World Map</strong></a>
  &nbsp;·&nbsp;
  <a href="#controls"><strong>🎮 Controls &amp; Audio</strong></a>
  &nbsp;·&nbsp;
  <a href="#launch"><strong>🚀 Play Locally</strong></a>
  &nbsp;·&nbsp;
  <a href="#engine"><strong>⚙️ Game Engine</strong></a>
</p>

</div>

---

<a id="quest"></a>

## 🧭 The Quest

**PathFinder** is a crisp, offline-first **route-planning puzzle game** built with zero external dependencies. Every stage drops your sea turtle onto a grid of warm sandy terrain surrounded by impassable reef blockers. Your mission is simple to grasp and deeply tactical to master: **chart one continuous, non-overlapping orthogonal route** through every required diamond checkpoint and reach the ocean wave before the timer expires.

<div align="center">
  <img src="assets/board-3d-guide.svg" alt="PathFinder 3D Isometric Tactical Board Preview — Level 11 Make a Stop" width="100%" />
</div>

### 📜 Five Rules of the Trail

| # | Rule | Tactical Note |
| :-: | :--- | :--- |
| **01** | **Start on the Sea Turtle (`S`)** | Draw your path outward from the turtle's current end tile. |
| **02** | **Orthogonal Steps Only** | Move **Up**, **Down**, **Left**, or **Right** — diagonal jumps are blocked. |
| **03** | **No Loops, No Reefs** | Never step on a striped **Blocked (`#`)** tile or revisit a tile already in your route. |
| **04** | **Collect Every Diamond (`◆`)** | All required amber checkpoints must be visited *before* entering the **Open Sea (`🌊`)**. |
| **05** | **Beat the Tide Clock** | Each level starts a live countdown immediately; clearing early saves your **Personal Best** time. |

---

<a id="codex"></a>

## 💎 Isometric Tile Codex & Star Mastery

Each board uses a built-in **Shortest-Route Solver** to award up to **3 Stars (`★★★`)** per puzzle (**210 ★** total across the campaign).

<div align="center">
  <img src="assets/tile-codex-3d.svg" alt="PathFinder Isometric Tile Codex and 3-Star Mastery System" width="100%" />
</div>

---

<a id="campaign"></a>

## 🗺️ Campaign World Map & Daily Challenge

Journey across **6 coastal chapters** (**70 handcrafted puzzles**) — from compact `4×4` warm-up beaches to `8×8` puzzles with paired portals — or test your routing instincts on a fresh **Daily Puzzle**.

<div align="center">
  <img src="assets/chapters-diorama.jpg" alt="PathFinder 3D Campaign Chapters Diorama — Easy, Medium, and Hard Islands" width="100%" />
</div>

<br />

<table>
  <thead>
    <tr>
      <th align="left">Chapter</th>
      <th align="left">Biome &amp; Focus</th>
      <th align="center">Levels</th>
      <th align="center">Grid Size</th>
      <th align="center">Checkpoints</th>
      <th align="center">Time Limit</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>01 · Easy</strong><br /><sub><em>First Trails</em></sub></td>
      <td>Short introductory coastal paths that gently scale checkpoint awareness.</td>
      <td align="center"><code>01 – 10</code></td>
      <td align="center"><code>4×4</code> → <code>5×5</code></td>
      <td align="center"><code>1 – 4 ◆</code></td>
      <td align="center"><code>01:00 – 01:45</code></td>
    </tr>
    <tr>
      <td><strong>02 · Medium</strong><br /><sub><em>Marked Routes</em></sub></td>
      <td>Winding detours, split lanes, and mid-size grids demanding lookahead.</td>
      <td align="center"><code>11 – 20</code></td>
      <td align="center"><code>5×5</code> → <code>6×6</code></td>
      <td align="center"><code>3 – 5 ◆</code></td>
      <td align="center"><code>02:00 – 02:54</code></td>
    </tr>
    <tr>
      <td><strong>03 · Hard</strong><br /><sub><em>Deep Terrain</em></sub></td>
      <td>Dense blockers, switchbacks, dead-end traps, and up to 7 checkpoints.</td>
      <td align="center"><code>21 – 30</code></td>
      <td align="center"><code>6×6</code></td>
      <td align="center"><code>4 – 7 ◆</code></td>
      <td align="center"><code>03:00 – 04:30</code></td>
    </tr>
    <tr><td>04 · Expert<br />The Lost Gates</td><td>Keys, gates and sealed checkpoints</td><td>31–40</td><td>6×6–7×7</td><td>4–7</td><td>04:30</td></tr>
    <tr><td>05 · Master<br />Tidal Bridges</td><td>Collecting the key raises an obstacle on the tile with four posts</td><td>41–60</td><td>7×7–8×8</td><td>7–14</td><td>05:00–06:35</td></tr>
    <tr><td>06 · Legendary<br />Mystic Passage</td><td>Match diamonds or stars to teleport once per pair</td><td>61–70</td><td>7×7–8×8</td><td>4–10</td><td>04:30–06:00</td></tr>
  </tbody>
</table>

> [!TIP]
> **📅 Daily Tide Challenge & Streak System**
> Every calendar day unlocks a deterministic puzzle (`dailyLevel`) rotated and mirrored across **8 dihedral board symmetries** (`dailyRows`). Complete today's challenge to keep your consecutive **Daily Streak** alive!

<details>
<summary><strong>📖 Explore the First 30 Levels (Exact Grids, Checkpoints, Optimal Moves &amp; Timers)</strong></summary>

<br />

#### Chapter 1 · Easy — *First Trails*

| # | Level Name | Grid | Checkpoints | Optimal Route | Timer |
| :-: | :--- | :-: | :-: | :-: | :-: |
| `01` | First steps | `4×4` | `1 ◆` | `6 moves` | `01:00` |
| `02` | The little loop | `4×4` | `1 ◆` | `9 moves` | `01:05` |
| `03` | Across the field | `4×4` | `1 ◆` | `6 moves` | `01:10` |
| `04` | Around the bend | `5×5` | `2 ◆` | `8 moves` | `01:15` |
| `05` | Pick a lane | `5×5` | `2 ◆` | `8 moves` | `01:20` |
| `06` | Hedge maze | `5×5` | `2 ◆` | `12 moves` | `01:25` |
| `07` | Narrow passage | `5×5` | `3 ◆` | `7 moves` | `01:30` |
| `08` | Fence line | `5×5` | `3 ◆` | `12 moves` | `01:35` |
| `09` | The shortcut | `5×5` | `3 ◆` | `18 moves` | `01:40` |
| `10` | Winding trail | `5×5` | `4 ◆` | `12 moves` | `01:45` |

#### Chapter 2 · Medium — *Marked Routes*

| # | Level Name | Grid | Checkpoints | Optimal Route | Timer |
| :-: | :--- | :-: | :-: | :-: | :-: |
| `11` | Make a stop | `5×5` | `3 ◆` | `12 moves` | `02:00` |
| `12` | A little detour | `5×5` | `3 ◆` | `16 moves` | `02:06` |
| `13` | The lookout | `5×5` | `3 ◆` | `14 moves` | `02:12` |
| `14` | River crossing | `5×5` | `3 ◆` | `14 moves` | `02:18` |
| `15` | Two stops | `5×5` | `4 ◆` | `16 moves` | `02:24` |
| `16` | Through the gate | `5×5` | `4 ◆` | `18 moves` | `02:30` |
| `17` | Scenic route | `5×5` | `4 ◆` | `18 moves` | `02:36` |
| `18` | Double back | `6×6` | `4 ◆` | `12 moves` | `02:42` |
| `19` | Across the ridge | `6×6` | `5 ◆` | `10 moves` | `02:48` |
| `20` | A diamond in the rough | `6×6` | `5 ◆` | `22 moves` | `02:54` |

#### Chapter 3 · Hard — *Deep Terrain*

| # | Level Name | Grid | Checkpoints | Optimal Route | Timer |
| :-: | :--- | :-: | :-: | :-: | :-: |
| `21` | Crossroads | `6×6` | `4 ◆` | `18 moves` | `03:00` |
| `22` | The long way | `6×6` | `4 ◆` | `18 moves` | `03:10` |
| `23` | Switchbacks | `6×6` | `4 ◆` | `24 moves` | `03:20` |
| `24` | Canyon walls | `6×6` | `5 ◆` | `22 moves` | `03:30` |
| `25` | Out and back | `6×6` | `5 ◆` | `24 moves` | `03:40` |
| `26` | Fault lines | `6×6` | `5 ◆` | `24 moves` | `03:50` |
| `27` | Triple turn | `6×6` | `6 ◆` | `24 moves` | `04:00` |
| `28` | Long shadows | `6×6` | `6 ◆` | `24 moves` | `04:10` |
| `29` | Deep passage | `6×6` | `6 ◆` | `24 moves` | `04:20` |
| `30` | The summit | `6×6` | `7 ◆` | `24 moves` | `04:30` |

</details>

---

<a id="controls"></a>

## 🎮 Controls, HUD Tools & Web Audio Synth

Play effortlessly across desktop, trackpad, touchscreens, and full keyboard navigation.

<table>
  <thead>
    <tr>
      <th align="left">Input / Action</th>
      <th align="left">In-Game Behavior</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Drag across adjacent tiles</strong></td>
      <td>Continuously paint your route from the turtle's current tile (mouse or touch pointer capture)</td>
    </tr>
    <tr>
      <td><strong>Click or Tap an adjacent tile</strong></td>
      <td>Step one tile orthogonally from the end of your current path</td>
    </tr>
    <tr>
      <td><kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd></td>
      <td>Move orthogonally from the focused active cell on the ARIA grid</td>
    </tr>
    <tr>
      <td><strong><code>↶ Undo</code></strong></td>
      <td>Remove the most recent step and resume from the previous tile</td>
    </tr>
    <tr>
      <td><strong><code>⟲ Undo all</code> / <code>↺ Restart</code></strong></td>
      <td>Clear the active route back to Start while keeping the puzzle active</td>
    </tr>
    <tr>
      <td><strong><code>✦ Hint</code></strong></td>
      <td>Runs the live solver from your current route prefix and highlights a valid next step (or warns if stuck)</td>
    </tr>
  </tbody>
</table>

### 🔊 Built-In Features & Accessibility

- **Procedural Web Audio Sound Engine:** Zero audio files required — synthesizes 8 distinct harmonic feedback cues (`start`, `step`, `checkpoint`, `invalid`, `undo`, `restart`, `hint`, `complete`) on the fly via the Web Audio API, toggleable anytime in **Settings**.
- **High-Contrast Mode:** Boosts tile boundary contrast, route stroke prominence, and blocker legibility with one switch (plus full `prefers-reduced-motion` and responsive mobile layout support).
- **Auto-Saved Progress & Drafts:** Stars, daily completions, personal best times, preferences, and even mid-puzzle route drafts + remaining timer state persist automatically in `localStorage` under `pathfinder-web-v1`.
- **Urgent Tide Warning:** Timer chip pulses gently when `≤ 15 seconds` remain.

---

<a id="launch"></a>

## 🚀 Play Locally

Zero package managers, zero bundlers, zero build steps. Serve the directory with any static HTTP server and dive right in:

```sh
git clone https://github.com/udvranto-studio/pathFinder-game.git
cd pathFinder-game
python3 -m http.server 8000
```

Then open **[http://localhost:8000](http://localhost:8000)** in any modern browser.

> [!NOTE]
> Opening [`index.html`](index.html) directly in a browser also works for a quick offline preview, though serving over HTTP is recommended.

---

<a id="engine"></a>

## ⚙️ Game Engine & Architecture

PathFinder uses plain JavaScript and CSS. Open `index.html` directly for offline play or serve the repository as a static site. No bundler or package installation is needed.

| Location | Responsibility |
| --- | --- |
| [index.html](index.html) | Page shell, studio guide and script loading order |
| [game.js](game.js) | Browser lifecycle and startup |
| [js/levels/](js/levels/) | Chapter definitions, campaign order, timers, checkpoint placement and daily rotation |
| [js/core/](js/core/) | Route solver, movement, scoring, countdown and saved progress |
| [js/characters/](js/characters/) | Character kits, unlocks and chooser cards |
| [js/ui/](js/ui/) | Screens, map, board and status messages |
| [js/input/](js/input/) | Keyboard, pointer, touch and button controls |
| [js/effects/](js/effects/) | Audio, checkpoint flights and celebrations |
| [styles.css](styles.css), [css/](css/), [characters.css](characters.css) | Shared styles, screen layouts, artwork and responsive rules |
| [tests/campaign.test.js](tests/campaign.test.js) | Node tests for the campaign, scoring and saved progress |

### Editing chapters

| Chapter | Levels | Source |
| --- | --- | --- |
| First Trails | 1–10 | [first-trails.js](js/levels/first-trails.js) |
| Marked Routes | 11–20 | [marked-routes.js](js/levels/marked-routes.js) |
| Deep Terrain | 21–30 | [deep-terrain.js](js/levels/deep-terrain.js) |
| The Lost Gates | 31–40 | [lost-gates.js](js/levels/lost-gates.js) |
| Tidal Bridges | 41–60 | [tidal-bridges.js](js/levels/tidal-bridges.js) |
| Mystic Passage | 61–70 | [mystic-passage.js](js/levels/mystic-passage.js) |

Use exactly two `P` tiles for a purple diamond pair and two `O` tiles for an orange star pair. Give each endpoint its own cell. The solver expands one adjacent input at a time. A portal edge adds both cells to the visited mask, so the pair cannot trigger again. [Route helpers](js/core/portal.js) count that edge as one move and exclude the jump from the painted trail.

Starting at Level 40, four dark corner posts mark a walkable tile. Collecting the key opens the gate and raises your character’s usual obstacle there. Undo past the key to lower it.

Tidal Bridges continues along a single path through Level 60. Teleportation begins at Level 61 in Mystic Passage. The original portal puzzles retain their timers and layouts.

On first load, saves marked with `mysticPassageV1` move portal stars and times from indices 50–59 to 60–69. Unmarked scores in the old range and conflicting destination records are archived. The `campaign70V1` marker prevents repeat migration. Continue follows the earliest unfinished level.

Each chapter defines the terrain, time in seconds, checkpoint targets and board rows. Keep existing levels in order because saved stars and best times use their indices. Daily puzzles use only the first 30 levels and their original rotation.

The scripts share classic browser bindings and load in the order declared in `index.html` using `defer`. This keeps direct file access working. Load chapter definitions before [level-manager.js](js/levels/level-manager.js) and keep `game.js` last.

Run `node --test tests/campaign.test.js` from the repository root with Node 20 or newer. The tests load scripts in page order with a simulated DOM. With Playwright and Chromium installed, run `node tests/browser.cjs` for offline desktop and emulated touch checks.

### 🧠 Under the Hood

- **Shortest routes (`solution`)** use breadth-first search with visited-cell bitmasks for portal actions and smaller puzzles. Long 8×8 boards without portals use depth-first search with a shortest-route bound. The solver prunes branches when a checkpoint lacks an entrance and exit or the remaining objectives are disconnected.
- **Procedural Checkpoint Placement (`campaignRows`):** Dynamically enriches early/mid boards with strategically scored off-path diamond checkpoints verified solvable within bounded state search.
- **Privacy & Browser Support:** Makes **zero network requests**, requires no account, and runs on any modern evergreen browser (Chrome, Edge, Firefox, or Safari) with JavaScript and `localStorage` enabled (play remains fully functional even if Web Audio or storage is restricted).

---

<div align="center">

**Edit the relevant source file and reload the page to preview your changes.**

<br />

<sub>Built with care by <strong>Rakib Hasan Piyas</strong>, <strong>Pranab</strong> &amp; <strong>Monira</strong> · <a href="https://github.com/udvranto-studio/pathFinder-game">udvranto-studio/pathFinder-game</a></sub>

</div>
