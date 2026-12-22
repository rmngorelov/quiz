// hangul.js
// Splits Korean words into letters (jamo) and joins letters back into syllable
// blocks, the same way a Korean keyboard does.
const Hangul = (() => {
  const INITIALS = [..."ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"];
  const VOWELS = [..."ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ"];
  const FINALS = [
    "",
    ..."ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ",
  ];

  const DOUBLE_VOWELS = {
    ㅗㅏ: "ㅘ",
    ㅗㅐ: "ㅙ",
    ㅗㅣ: "ㅚ",
    ㅜㅓ: "ㅝ",
    ㅜㅔ: "ㅞ",
    ㅜㅣ: "ㅟ",
    ㅡㅣ: "ㅢ",
  };
  const DOUBLE_FINALS = {
    ㄱㅅ: "ㄳ",
    ㄴㅈ: "ㄵ",
    ㄴㅎ: "ㄶ",
    ㄹㄱ: "ㄺ",
    ㄹㅁ: "ㄻ",
    ㄹㅂ: "ㄼ",
    ㄹㅅ: "ㄽ",
    ㄹㅌ: "ㄾ",
    ㄹㅍ: "ㄿ",
    ㄹㅎ: "ㅀ",
    ㅂㅅ: "ㅄ",
  };
  const SPLIT_FINALS = Object.fromEntries(
    Object.entries(DOUBLE_FINALS).map(([pair, joined]) => [joined, [...pair]]),
  );

  const FIRST_SYLLABLE = 0xac00;
  const LAST_SYLLABLE = 0xd7a3;

  const isSyllable = (char) => {
    const code = char.charCodeAt(0);
    return code >= FIRST_SYLLABLE && code <= LAST_SYLLABLE;
  };

  // "싫어요" -> ㅅ ㅣ ㄹ ㅎ ㅇ ㅓ ㅇ ㅛ. Spaces and punctuation are dropped.
  function decompose(text) {
    return [...text].filter(isSyllable).flatMap((char) => {
      const index = char.charCodeAt(0) - FIRST_SYLLABLE;
      const initial = INITIALS[Math.floor(index / 588)];
      const vowel = VOWELS[Math.floor((index % 588) / 28)];
      const final = FINALS[index % 28];
      return [initial, vowel, ...(SPLIT_FINALS[final] || [final])].filter(
        Boolean,
      );
    });
  }

  function joinBlock({ initial, vowel, final }) {
    if (!initial || !vowel) return initial || vowel || "";
    return String.fromCharCode(
      FIRST_SYLLABLE +
        INITIALS.indexOf(initial) * 588 +
        VOWELS.indexOf(vowel) * 28 +
        FINALS.indexOf(final || ""),
    );
  }

  // Joins letters in typing order. A consonant sits at the bottom of the current
  // block until a vowel follows, and then it moves on to start the next block.
  function compose(letters) {
    let text = "";
    let block = {};
    const startNew = (next = {}) => {
      text += joinBlock(block);
      block = next;
    };

    for (const letter of letters) {
      if (VOWELS.includes(letter)) {
        if (block.final) {
          const [stays, moves] = SPLIT_FINALS[block.final] || ["", block.final];
          block.final = stays;
          startNew({ initial: moves, vowel: letter });
        } else if (!block.vowel) {
          block.vowel = letter;
        } else if (DOUBLE_VOWELS[block.vowel + letter]) {
          block.vowel = DOUBLE_VOWELS[block.vowel + letter];
        } else {
          startNew({ vowel: letter });
        }
      } else if (INITIALS.includes(letter)) {
        const isOpen = block.initial && block.vowel;
        if (isOpen && !block.final && FINALS.includes(letter)) {
          block.final = letter;
        } else if (isOpen && DOUBLE_FINALS[block.final + letter]) {
          block.final = DOUBLE_FINALS[block.final + letter];
        } else {
          startNew({ initial: letter });
        }
      } else {
        startNew();
        text += letter;
      }
    }
    startNew();
    return text;
  }

  // Standard Korean keyboard layout: [physical key, letter, letter with shift]
  const KEYBOARD = [
    [
      ["KeyQ", "ㅂ", "ㅃ"],
      ["KeyW", "ㅈ", "ㅉ"],
      ["KeyE", "ㄷ", "ㄸ"],
      ["KeyR", "ㄱ", "ㄲ"],
      ["KeyT", "ㅅ", "ㅆ"],
      ["KeyY", "ㅛ"],
      ["KeyU", "ㅕ"],
      ["KeyI", "ㅑ"],
      ["KeyO", "ㅐ", "ㅒ"],
      ["KeyP", "ㅔ", "ㅖ"],
    ],
    [
      ["KeyA", "ㅁ"],
      ["KeyS", "ㄴ"],
      ["KeyD", "ㅇ"],
      ["KeyF", "ㄹ"],
      ["KeyG", "ㅎ"],
      ["KeyH", "ㅗ"],
      ["KeyJ", "ㅓ"],
      ["KeyK", "ㅏ"],
      ["KeyL", "ㅣ"],
    ],
    [
      ["KeyZ", "ㅋ"],
      ["KeyX", "ㅌ"],
      ["KeyC", "ㅊ"],
      ["KeyV", "ㅍ"],
      ["KeyB", "ㅠ"],
      ["KeyN", "ㅜ"],
      ["KeyM", "ㅡ"],
    ],
  ];

  function letterForKey(code, shift) {
    const key = KEYBOARD.flat().find(([physical]) => physical === code);
    return key ? (shift && key[2]) || key[1] : null;
  }

  return { decompose, compose, isSyllable, letterForKey, KEYBOARD };
})();

if (typeof module !== "undefined") module.exports = Hangul;
