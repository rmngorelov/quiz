// quiz.js
// All the learning logic: word levels, lessons, washed-up words and the practice
// test. Nothing in here touches the page.

// A lesson takes a place's words through one step. Finishing a step earns a gift,
// and a word is mastered after the last one.
const STEPS = ["read", "find", "build"];
const MASTERED = STEPS.length;
const LESSON_LENGTH = 10;
// A word washes up on the beach, for extra practice, after this many misses.
const MISSES_UNTIL_LOST = 2;
const CHOICE_COUNT = 4;
const EXTRA_TILES = 3;

// Letters that are easy to mix up, used as decoy tiles.
const LOOKALIKES = {
  ㅏ: "ㅑㅓ",
  ㅑ: "ㅏㅕ",
  ㅓ: "ㅗㅕ",
  ㅕ: "ㅓㅑ",
  ㅗ: "ㅓㅛ",
  ㅛ: "ㅗㅕ",
  ㅜ: "ㅡㅠ",
  ㅠ: "ㅜㅛ",
  ㅡ: "ㅜㅣ",
  ㅣ: "ㅡㅐ",
  ㅐ: "ㅔㅏ",
  ㅔ: "ㅐㅓ",
  ㅖ: "ㅔㅐ",
  ㅒ: "ㅐㅖ",
  ㅘ: "ㅝㅏ",
  ㅝ: "ㅘㅓ",
  ㅙ: "ㅚㅐ",
  ㅚ: "ㅙㅟ",
  ㅞ: "ㅙㅔ",
  ㅟ: "ㅢㅚ",
  ㅢ: "ㅟㅡ",
  ㄱ: "ㅋㄴ",
  ㄲ: "ㄱㅋ",
  ㅋ: "ㄱㅌ",
  ㄴ: "ㄹㄱ",
  ㄷ: "ㅌㄹ",
  ㄸ: "ㄷㅌ",
  ㅌ: "ㄷㅋ",
  ㄹ: "ㄴㄷ",
  ㅁ: "ㅂㅇ",
  ㅂ: "ㅍㅁ",
  ㅃ: "ㅂㅍ",
  ㅍ: "ㅂㅌ",
  ㅅ: "ㅆㅈ",
  ㅆ: "ㅅㅉ",
  ㅈ: "ㅊㅅ",
  ㅉ: "ㅈㅊ",
  ㅊ: "ㅈㅎ",
  ㅇ: "ㅎㅁ",
  ㅎ: "ㅇㅊ",
};

function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Spacing and punctuation never decide whether Korean is right.
const plainKorean = (text) => text.normalize("NFC").replace(/[\s?!.,~]/g, "");

const plainEnglish = (text) =>
  text
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[^a-z0-9' ]/g, " ")
    .replace(/'/g, "")
    .replace(/\s+/g, " ")
    .trim();

// "to see, to look (at)" -> ["to see", "to look (at)"], ignoring marks inside ( ).
const splitMeanings = (english) =>
  english
    .split(/[;,/](?![^(]*\))/)
    .map((part) => part.trim())
    .filter(Boolean);

// Little words a kid may reasonably leave out or add.
const dropLittleWords = (text) =>
  text
    .replace(/^(to be|to|a|an|the|i am|im|its|it is|i) /, "")
    .replace(/ (it|me|you)$/, "");

// Counts one added, missing, wrong or swapped letter as one slip.
function isOneSlipAway(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let start = 0;
  while (start < a.length && a[start] === b[start]) start++;
  const restA = a.slice(start);
  const restB = b.slice(start);
  return (
    restA.slice(1) === restB.slice(1) ||
    restA.slice(1) === restB ||
    restA === restB.slice(1) ||
    (restA[0] === restB[1] &&
      restA[1] === restB[0] &&
      restA.slice(2) === restB.slice(2))
  );
}

class Quiz {
  constructor(storage) {
    this.storage = storage;
    this.storageKey = "hangulIsland";
    this.places = [];
    this.words = [];
    this.progress = {}; // korean -> { level, misses, lost }
    this.lesson = null;
    this.test = null;
    this.soundOn = true;
  }

  // ---------- Loading and saving ----------

  load(data) {
    this.places = data.places;
    this.prizes = data.prizes;
    this.words = data.places.flatMap((place) =>
      place.words.map((word) => ({ ...word, placeId: place.id })),
    );
    this.byKorean = new Map(this.words.map((word) => [word.korean, word]));
    this.restore();
  }

  readSaved(key) {
    try {
      return JSON.parse(this.storage.getItem(key));
    } catch (error) {
      console.error("Could not read saved progress:", error);
      return null;
    }
  }

  restore() {
    // The subway version of this quiz saved under another name. Its words and
    // levels carry over.
    const saved =
      this.readSaved(this.storageKey) || this.readSaved("hangulLine");
    if (!saved) return;

    this.progress = saved.progress || {};
    this.soundOn = saved.soundOn !== false;

    // The word list may have been edited since the last visit, so drop anything
    // that points at a word or place that no longer exists.
    const isKnown = (korean) => this.byKorean.has(korean);
    const { lesson, test } = saved;
    if (lesson && lesson.words.every(isKnown)) {
      const placeExists = !lesson.placeId || this.getPlace(lesson.placeId);
      this.lesson = placeExists ? lesson : null;
    }
    if (test && test.words.every(isKnown)) this.test = test;
  }

  save() {
    try {
      this.storage.setItem(
        this.storageKey,
        JSON.stringify({
          progress: this.progress,
          lesson: this.lesson,
          test: this.test,
          soundOn: this.soundOn,
        }),
      );
    } catch (error) {
      console.error("Could not save progress:", error);
    }
  }

  reset() {
    this.progress = {};
    this.lesson = null;
    this.test = null;
    this.save();
  }

  // ---------- Words and places ----------

  getPlace(placeId) {
    return this.places.find((place) => place.id === placeId);
  }

  getProgress(korean) {
    if (!this.progress[korean]) {
      this.progress[korean] = { level: 0, misses: 0, lost: false };
    }
    return this.progress[korean];
  }

  getLevel(korean) {
    return this.progress[korean]?.level || 0;
  }

  getPlaceStats(place) {
    const levels = place.words.map((word) => this.getLevel(word.korean));
    // A step is finished once every word has passed it.
    const finishedSteps = Math.min(MASTERED, ...levels);
    return {
      total: levels.length,
      finishedSteps,
      // How many words have already passed the step being worked on.
      ready: levels.filter((level) => level > finishedSteps).length,
      isDone: finishedSteps === MASTERED,
    };
  }

  getOverallStats() {
    return {
      total: this.words.length,
      mastered: this.words.filter(
        (word) => this.getLevel(word.korean) >= MASTERED,
      ).length,
      placesDone: this.places.filter(
        (place) => this.getPlaceStats(place).isDone,
      ).length,
    };
  }

  getNextPlace() {
    return this.places.find((place) => !this.getPlaceStats(place).isDone);
  }

  getLostWords() {
    return this.words.filter((word) => this.progress[word.korean]?.lost);
  }

  // Every gift the finished steps have earned so far.
  getEarnedGifts() {
    const gifts = this.places.flatMap((place) =>
      place.gifts.slice(0, this.getPlaceStats(place).finishedSteps),
    );
    return this.getNextPlace() ? gifts : [...gifts, this.prizes.island];
  }

  // ---------- Lessons ----------

  // Works on the first step that some words haven't passed. When there is none,
  // the lesson is a review: every word is built, and levels stay put.
  startLesson(placeId) {
    const place = this.getPlace(placeId);
    const { finishedSteps, isDone } = this.getPlaceStats(place);
    const words = isDone
      ? place.words
      : place.words.filter(
          (word) => this.getLevel(word.korean) === finishedSteps,
        );
    this.beginLesson(
      isDone ? "review" : "place",
      placeId,
      words,
      Math.min(finishedSteps, MASTERED - 1),
    );
  }

  // Washed-up words come home after two right answers in a row: find it, then
  // build it.
  startLostLesson() {
    this.beginLesson("lost", null, this.getLostWords(), 1);
  }

  beginLesson(mode, placeId, words, step) {
    const picked = shuffle(words)
      .slice(0, LESSON_LENGTH)
      .map((word) => word.korean);
    this.lesson = {
      mode,
      placeId,
      step,
      words: picked,
      queue: picked.map((korean) => ({ korean, step })),
      missed: [],
    };
    this.save();
  }

  isLessonFinished() {
    return Boolean(this.lesson) && this.lesson.queue.length === 0;
  }

  endLesson() {
    this.lesson = null;
    this.save();
  }

  // How many of the lesson's words are finished.
  getLessonDoneCount() {
    const { words, queue } = this.lesson;
    return words.length - queue.length;
  }

  getQuestion() {
    const [item] = this.lesson.queue;
    const word = this.byKorean.get(item.korean);
    const kind = STEPS[item.step];
    return {
      word,
      kind,
      choices: kind === "build" ? null : this.pickChoices(word),
      tiles: kind === "build" ? this.pickTiles(word) : null,
    };
  }

  // Two words clash when they share a meaning, such as 하지만 and 그렇지만.
  // Showing both would make a question with two right answers.
  doWordsClash(a, b) {
    const meaningsOf = (word) =>
      splitMeanings(word.english).map((meaning) => meaning.toLowerCase());
    const meanings = meaningsOf(a);
    return meaningsOf(b).some((meaning) => meanings.includes(meaning));
  }

  pickChoices(word) {
    const others = shuffle(
      this.words.filter(
        (other) =>
          other.korean !== word.korean && !this.doWordsClash(word, other),
      ),
    );
    const nearby = others.filter((other) => other.placeId === word.placeId);
    const farAway = others.filter((other) => other.placeId !== word.placeId);
    const wrong = [];
    // Mostly words from the same place, which are harder to tell apart.
    [...nearby.slice(0, 2), ...farAway, ...nearby.slice(2)].forEach((other) => {
      const isClear = wrong.every(
        (picked) => !this.doWordsClash(picked, other),
      );
      if (wrong.length < CHOICE_COUNT - 1 && isClear) wrong.push(other);
    });
    return shuffle([word, ...wrong]);
  }

  pickTiles(word) {
    const letters = Hangul.decompose(word.korean);
    const decoys = [
      ...new Set(letters.flatMap((letter) => [...(LOOKALIKES[letter] || "")])),
    ].filter((letter) => !letters.includes(letter));
    return shuffle([...letters, ...shuffle(decoys).slice(0, EXTRA_TILES)]);
  }

  // `answer` is the Korean of the word picked or built, or null for "Show me".
  answerQuestion(question, answer) {
    const { word } = question;
    const { lesson } = this;
    const item = lesson.queue.shift();
    const progress = this.getProgress(word.korean);
    const isCorrect =
      answer !== null && plainKorean(answer) === plainKorean(word.korean);

    if (isCorrect) {
      if (lesson.mode === "place") {
        progress.level = Math.max(progress.level, item.step + 1);
      } else if (lesson.mode === "lost" && item.step < MASTERED - 1) {
        lesson.queue.push({ ...item, step: item.step + 1 });
      } else if (lesson.mode === "lost") {
        progress.lost = false;
        progress.misses = 0;
      }
    } else {
      progress.misses++;
      if (lesson.mode === "review" || progress.misses >= MISSES_UNTIL_LOST) {
        progress.lost = true;
      }
      if (!lesson.missed.includes(word.korean)) {
        lesson.missed.push(word.korean);
      }
      // The word comes back at the end of the lesson until it's right.
      lesson.queue.push({ ...item, step: lesson.step });
    }

    this.save();
    return {
      isCorrect,
      isWordDone: !lesson.queue.some((left) => left.korean === word.korean),
      isLessonFinished: this.isLessonFinished(),
      isPerfect: this.isLessonFinished() && lesson.missed.length === 0,
    };
  }

  // ---------- Practice test ----------

  // `direction` is "toKorean" or "toEnglish", like the two paper study guides.
  startTest(direction, length) {
    this.test = {
      direction,
      words: shuffle(this.words)
        .slice(0, length)
        .map((word) => word.korean),
      answers: Array(Math.min(length, this.words.length)).fill(""),
      index: 0,
      marks: null,
    };
    this.save();
  }

  saveTestAnswer(answer) {
    this.test.answers[this.test.index] = answer;
    this.save();
  }

  moveTest(change) {
    const last = this.test.words.length - 1;
    this.test.index = Math.min(last, Math.max(0, this.test.index + change));
    this.save();
  }

  finishTest() {
    const { words, answers, direction } = this.test;
    this.test.marks = words.map((korean, i) => {
      const word = this.byKorean.get(korean);
      const isCorrect =
        direction === "toKorean"
          ? this.isKoreanRight(word, Hangul.compose(answers[i]))
          : this.isEnglishRight(word, answers[i]);
      const wasLost = Boolean(this.progress[korean]?.lost);
      if (!isCorrect) this.getProgress(korean).lost = true;
      return { isCorrect, wasLost };
    });
    this.save();
  }

  // The answer key says to accept any reasonable meaning, so a person can
  // overrule the marking.
  overruleTestMark(index) {
    const mark = this.test.marks[index];
    mark.isCorrect = !mark.isCorrect;
    this.getProgress(this.test.words[index]).lost =
      mark.wasLost || !mark.isCorrect;
    this.save();
  }

  endTest() {
    this.test = null;
    this.save();
  }

  isKoreanRight(word, answer) {
    const typed = plainKorean(answer);
    return [word.korean, ...(word.sameAs || [])].some(
      (korean) => plainKorean(korean) === typed,
    );
  }

  // Every way of writing a word's meaning that counts as right.
  getMeanings(word) {
    const forms = [word.english, ...(word.alsoAccept || [])].flatMap((text) =>
      [text, ...splitMeanings(text)].flatMap((meaning) => [
        meaning,
        meaning.replace(/\([^)]*\)/g, " "),
      ]),
    );
    return new Set(forms.map(plainEnglish).filter(Boolean));
  }

  isEnglishRight(word, answer) {
    // "to look / to watch" is one answer with two tries; every part must fit.
    const parts = splitMeanings(answer).map(plainEnglish).filter(Boolean);
    if (parts.length === 0) return false;
    const whole = plainEnglish(answer);
    return (
      this.isMeaningRight(word, whole) ||
      parts.every((part) => this.isMeaningRight(word, part))
    );
  }

  isMeaningRight(word, typed) {
    const core = dropLittleWords(typed);
    const meanings = [...this.getMeanings(word)];
    if (
      meanings.some(
        (meaning) => meaning === typed || dropLittleWords(meaning) === core,
      )
    ) {
      return true;
    }
    // An exact match for some other word is a mix-up, not a typo.
    if (this.words.some((other) => this.getMeanings(other).has(typed))) {
      return false;
    }
    return meanings
      .map(dropLittleWords)
      .some((meaning) => meaning.length >= 5 && isOneSlipAway(core, meaning));
  }

  getTestScore() {
    return this.test.marks.filter((mark) => mark.isCorrect).length;
  }

  // Prizes this test has earned. Longer tests can win better ones.
  getTestPrizes() {
    const { length } = this.test.words;
    const percent = (100 * this.getTestScore()) / length;
    return this.prizes.test
      .filter((prize) => length >= prize.words && percent >= prize.percent)
      .map((prize) => prize.gift);
  }
}

if (typeof module !== "undefined") {
  module.exports = { Quiz, STEPS, MASTERED };
}
