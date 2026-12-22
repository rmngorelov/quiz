# Quiz App Project Guidelines

## Project Structure

- `index.html`: Main HTML entry point
- `css/styles.css`: CSS styling
- `js/app.js`: Screens and UI interaction
- `js/quiz.js`: Quiz logic implementation (OOP pattern), no DOM access
- `js/hangul.js`: Splits Korean words into letters and joins them into syllable blocks
- `js/art.js`: SVG drawings (skyline, train, stamps, icons)
- `data/words.json`: The words, grouped into stops (format described in README.md)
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
- Separate UI logic (app.js) from business logic (quiz.js)
- Use responsive design patterns with media queries

## Quiz App Features

- Ten themed stops on a subway line, ten Korean words each
- Mastery-based learning: each word is read, found, then built from letter tiles
- A stamp for every finished stop
- Lost & Found: extra practice for missed words
- Practice test in either direction, with an on-screen Korean keyboard
- Audio feedback for answers, and spoken Korean where the device has a voice
- Persistence of learning progress (words are saved by their Korean spelling)
