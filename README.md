# Daily Quest Master

A pixel-art fantasy RPG that turns your real daily to-do list into quests.

Pick a hero and a path, plan your day's tasks in one of nine realms, and tick them off to walk your hero along the path, earn XP, play minigames and face the boss at the end of the biome.

## Run it

No install or build step. Open `index.html` in a browser (Chrome, Safari, Edge or Firefox).

Progress is saved in that browser's local storage. Use **Settings → Export backup** to move it to another browser or computer.

## What's in the game

- **Heroes and paths:** nine paths (Paladin, Samurai, Ranger, Rogue, Knight, Mage, Assassin, Dragonslayer, Necromancer). Each has a character, backstory, a passive power, a once-a-day active power and a home realm with +50% XP.
- **Outfits and companions:** 12 outfits and 10 companions, unlocked as you level up.
- **Levels 1–15:** each level is a story chapter with rewards (outfits, companions, new realms, treasure). See the Road of Levels on the Progress tab.
- **Today:** plan real tasks (with suggested tasks for your path), tick them off, change difficulty, add quests during the day. Daily rituals can be added automatically.
- **Minigames:** five game types (Timing, Memory, Reflex, Pairs, Combo). Each realm has two games that appear as encounters along the path, plus six arcade games and a Daily Trial.
- **Bosses:** a boss waits at the end of every biome and opens when every quest is done. Boss fights switch game type each clash. Victories drop treasure for your hoard.
- **Optional Claude narration:** paste an Anthropic API key in Settings and Claude writes a title, setup and payoff for each quest. Without a key, built-in story text is used.

## Files

- `index.html` – page shell
- `app.js` – all game logic and screens
- `styles.css` – styles
- `assets/` – art (panoramas, world map, crests, bosses, heroes, outfits, companions, items, minigame art). `assets/originals/` holds the full source art sheets.
