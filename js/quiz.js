// quiz.js
// All the learning logic: word levels, rides, Lost & Found and the practice test.
// Nothing in here touches the page.

// Each right answer moves a word up one step. After the last step it is mastered.
const STEPS = ["read", "find", "build"];
const MASTERED = STEPS.length;
const RIDE_LENGTH = 10;
// A word goes to the Lost & Found after this many misses.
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
    this.storageKey = "hangulLine";
    this.stops = [];
    this.words = [];
    this.progress = {}; // korean -> { level, misses, lost }
    this.ride = null;
    this.test = null;
    this.soundOn = true;
  }

  // ---------- Loading and saving ----------

  load(data) {
    this.stops = data.stops;
    this.words = data.stops.flatMap((stop) =>
      stop.words.map((word) => ({ ...word, stopId: stop.id })),
    );
    this.byKorean = new Map(this.words.map((word) => [word.korean, word]));
    this.restore();
  }

  restore() {
    let saved = null;
    try {
      saved = JSON.parse(this.storage.getItem(this.storageKey));
    } catch (error) {
      console.error("Could not read saved progress:", error);
    }
    if (!saved) return;

    this.progress = saved.progress || {};
    this.soundOn = saved.soundOn !== false;

    // The word list may have been edited since the last visit, so drop anything
    // that points at a word or stop that no longer exists.
    const isKnown = (korean) => this.byKorean.has(korean);
    if (saved.ride && saved.ride.queue.every((item) => isKnown(item.korean))) {
      const stopExists =
        !saved.ride.stopId || Boolean(this.getStop(saved.ride.stopId));
      this.ride = stopExists ? saved.ride : null;
    }
    if (saved.test && saved.test.words.every(isKnown)) this.test = saved.test;
  }

  save() {
    try {
      this.storage.setItem(
        this.storageKey,
        JSON.stringify({
          progress: this.progress,
          ride: this.ride,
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
    this.ride = null;
    this.test = null;
    this.save();
  }

  // ---------- Words and stops ----------

  getStop(stopId) {
    return this.stops.find((stop) => stop.id === stopId);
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

  getStopStats(stop) {
    const levels = stop.words.map((word) => this.getLevel(word.korean));
    const mastered = levels.filter((level) => level >= MASTERED).length;
    return {
      total: levels.length,
      mastered,
      percent: Math.round(
        (100 * levels.reduce((sum, level) => sum + level, 0)) /
          (levels.length * MASTERED),
      ),
      isStarted: levels.some((level) => level > 0),
      hasStamp: mastered === levels.length,
    };
  }

  getOverallStats() {
    const stats = this.stops.map((stop) => this.getStopStats(stop));
    const steps = this.words.reduce(
      (sum, word) => sum + this.getLevel(word.korean),
      0,
    );
    return {
      total: this.words.length,
      mastered: stats.reduce((sum, stop) => sum + stop.mastered, 0),
      stamps: stats.filter((stop) => stop.hasStamp).length,
      percent: (100 * steps) / (this.words.length * MASTERED),
    };
  }

  getNextStop() {
    return this.stops.find((stop) => !this.getStopStats(stop).hasStamp);
  }

  getLostWords() {
    return this.words.filter((word) => this.progress[word.korean]?.lost);
  }

  // ---------- Rides ----------

  // A stop ride asks each unfinished word at its own step. Riding a stop that
  // already has its stamp is a review: every word is built, and levels stay put.
  startStopRide(stopId) {
    const stop = this.getStop(stopId);
    const unfinished = stop.words.filter(
      (word) => this.getLevel(word.korean) < MASTERED,
    );
    const isReview = unfinished.length === 0;
    // Words furthest behind go first, so the whole stop moves up together.
    const picked = shuffle(isReview ? stop.words : unfinished)
      .sort((a, b) => this.getLevel(a.korean) - this.getLevel(b.korean))
      .slice(0, RIDE_LENGTH);
    this.beginRide(isReview ? "review" : "stop", stopId, shuffle(picked));
  }

  // Lost words come home after two right answers in a row: find it, then build it.
  startLostRide() {
    const picked = shuffle(this.getLostWords()).slice(0, RIDE_LENGTH);
    this.beginRide("lost", null, picked);
  }

  beginRide(mode, stopId, words) {
    this.ride = {
      mode,
      stopId,
      queue: words.map((word) => ({
        korean: word.korean,
        step: mode === "lost" ? 1 : 2,
      })),
      words: words.map((word) => word.korean),
      missed: [],
      isStampEarned: false,
    };
    this.save();
  }

  isRideFinished() {
    return Boolean(this.ride) && this.ride.queue.length === 0;
  }

  endRide() {
    this.ride = null;
    this.save();
  }

  getRidePercent() {
    const { mode, queue, words } = this.ride;
    const stepsPerWord = mode === "lost" ? 2 : 1;
    const stepsLeft = queue.reduce(
      (sum, item) => sum + (mode === "lost" ? MASTERED - item.step : 1),
      0,
    );
    return 100 * (1 - stepsLeft / (words.length * stepsPerWord));
  }

  getQuestion() {
    const item = this.ride.queue[0];
    const word = this.byKorean.get(item.korean);
    const step =
      this.ride.mode === "stop"
        ? Math.min(this.getLevel(word.korean), MASTERED - 1)
        : item.step;
    const kind = STEPS[step];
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
    const nearby = others.filter((other) => other.stopId === word.stopId);
    const farAway = others.filter((other) => other.stopId !== word.stopId);
    const wrong = [];
    // Mostly words from the same stop, which are harder to tell apart.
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
    const { ride } = this;
    const [item] = ride.queue;
    const progress = this.getProgress(word.korean);
    const isCorrect =
      answer !== null && plainKorean(answer) === plainKorean(word.korean);

    ride.queue.shift();
    if (isCorrect) {
      if (ride.mode === "stop") {
        progress.level = Math.min(MASTERED, progress.level + 1);
      } else if (ride.mode === "lost") {
        if (item.step < MASTERED - 1) {
          ride.queue.push({ ...item, step: item.step + 1 });
        } else {
          progress.lost = false;
          progress.misses = 0;
        }
      }
    } else {
      progress.misses++;
      if (ride.mode === "stop") {
        progress.level = Math.max(0, progress.level - 1);
      }
      if (ride.mode === "review" || progress.misses >= MISSES_UNTIL_LOST) {
        progress.lost = true;
      }
      if (!ride.missed.includes(word.korean)) ride.missed.push(word.korean);
      ride.queue.push(ride.mode === "lost" ? { ...item, step: 1 } : item);
    }

    if (ride.queue.length === 0 && ride.mode === "stop") {
      ride.isStampEarned = this.getStopStats(
        this.getStop(ride.stopId),
      ).hasStamp;
    }
    this.save();
    return { isCorrect, level: progress.level };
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
}

if (typeof module !== "undefined") {
  module.exports = { Quiz, STEPS, MASTERED };
}
