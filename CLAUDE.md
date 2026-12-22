# Quiz App Project Guidelines

## Project Structure

- `index.html`: Main HTML entry point
- `css/styles.css`: CSS styling
- `data/words.json`: Places, neighbors, words, gifts and prizes (format described in README.md)
- `js/quiz.js`: Learning logic (`Quiz` class): word levels, lessons, practice test. No DOM access
- `js/wardrobe.js`: The player (`Wardrobe` class): look, owned clothes, outfit, coins. No DOM access
- `js/hangul.js`: Splits Korean words into letters and joins them into syllable blocks
- `js/draw.js`: SVG helpers (colours, shapes, mirrored parts) that all drawings use
- `js/character.js`: Draws the player and the animal neighbors, wearing any clothes
- `js/clothes.js`: The clothing catalogue: names, prices, colours and drawings
- `js/island.js`: Draws the map, buildings and backdrops, and finds walking routes
- `js/art.js`: Icons, coins, hearts and gift boxes
- `js/ui.js`: Shared screen pieces: elements, buttons, sounds, speech
- `js/app.js`: Startup, moving between screens, the island and neighbor visits
- `js/lessons.js`: Lesson, gift and practice test screens
- `js/dressup.js`: Character maker, closet, shop and photo screens
- `sounds/*.mp3`: Audio feedback files

## Development Commands

- **Run locally**: `python3 -m http.server`, then open http://localhost:8000 (opening `index.html` as a file can't load the words)
- **Validate HTML**: `npx html-validate index.html`
- **Lint JS**: `npx eslint js/*.js`
- **Lint CSS**: `npx stylelint "css/*.css"`
- **Format code**: `npx prettier --write **/*.{js,html,css,json}`
- **Format specific file**: `npx prettier --write js/app.js`

## Code Style Guidelines

- Use ES6+ JavaScript features (classes, arrow functions, const/let)
- Follow camelCase for variables/functions, PascalCase for classes
- 2-space indentation for all files
- Handle errors with try/catch blocks for async operations
- Use descriptive variable/function names that reflect purpose
- Document complex logic with concise comments
- Implement state persistence with localStorage
- Maintain semantic HTML structure
- Create modular, single-responsibility functions
- Use responsive design patterns with media queries

- Keep logic (quiz.js, wardrobe.js) apart from drawings and from screens
- All art is original SVG drawn in code; clothes share the character's 300 x 400 drawing

## Quiz App Features

- A cozy island with ten places; each neighbor teaches ten Korean words
- Mastery-based learning: each word is read, found, then built from letter tiles
- Finishing a step always earns a piece of the neighbor's outfit
- Right answers earn coins for the tailor shop
- A character to customize: hair, face, skin, and clothes with colour choices
- Bottles on the beach: extra practice for missed words
- Practice test in either direction, with an on-screen Korean keyboard and prizes
- Audio feedback for answers, and spoken Korean where the device has a voice
- Persistence of learning progress (words are saved by their Korean spelling)
