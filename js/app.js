// app.js
// Draws each screen and passes taps and key presses to the quiz logic.
document.addEventListener("DOMContentLoaded", async () => {
  const view = document.getElementById("view");
  const announcer = document.getElementById("announcer");
  const { ICONS } = Art;

  const STEP_LABELS = {
    read: "What does this mean?",
    find: "Find the Korean",
    build: "Build it in Korean",
  };

  let quiz;
  try {
    quiz = new Quiz(window.localStorage);
  } catch (error) {
    // Some browsers block storage in private windows. The quiz still works.
    console.error("Progress can't be saved in this browser:", error);
    quiz = new Quiz({ getItem: () => null, setItem: () => {} });
  }

  // ---------- Small helpers ----------

  // Builds an element. Text children are always added as text, never as HTML.
  function el(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    Object.entries(props).forEach(([name, value]) => {
      if (value === undefined || value === null || value === false) return;
      if (name === "svg")
        node.innerHTML = value; // only ever drawings from art.js
      else if (name === "style") {
        Object.entries(value).forEach(([key, v]) =>
          node.style.setProperty(key, v),
        );
      } else if (name.startsWith("on")) {
        node.addEventListener(name.slice(2), value);
      } else node.setAttribute(name, value === true ? "" : value);
    });
    node.append(...children.flat().filter((child) => child || child === 0));
    return node;
  }

  const korean = (text, props = {}) =>
    el("span", { lang: "ko", ...props }, text);
  const drawing = (svg, className) =>
    el("span", { class: className, svg, "aria-hidden": "true" });
  const button = (label, onclick, className = "button", props = {}) =>
    el(
      "button",
      { type: "button", class: className, onclick, ...props },
      label,
    );

  const announce = (text) => {
    announcer.textContent = text;
  };

  // Black or white, whichever is easier to read on a stop's colour.
  function inkFor(color) {
    const [r, g, b] = [1, 3, 5].map((start) => {
      const channel = parseInt(color.slice(start, start + 2), 16) / 255;
      return channel <= 0.03928
        ? channel / 12.92
        : ((channel + 0.055) / 1.055) ** 2.4;
    });
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return 1.05 / (luminance + 0.05) > (luminance + 0.05) / 0.056
      ? "#ffffff"
      : "#11151c";
  }

  const lineStyle = (stop) => ({
    "--line": stop.color,
    "--on-line": inkFor(stop.color),
  });

  // The Lost & Found has no stop of its own.
  const LOST_OFFICE = {
    korean: "분실물센터",
    english: "Lost & Found",
    color: "#F2B705",
  };

  // ---------- Sound ----------

  const synth = window.speechSynthesis;
  const findKoreanVoice = () =>
    synth?.getVoices().find((voice) => /^ko\b|^ko_/i.test(voice.lang));

  function updateVoice() {
    document.body.classList.toggle("has-voice", Boolean(findKoreanVoice()));
  }

  function say(text) {
    const voice = findKoreanVoice();
    if (!voice) return;
    synth.cancel();
    const speech = new SpeechSynthesisUtterance(text);
    speech.voice = voice;
    speech.lang = "ko-KR";
    speech.rate = 0.85;
    synth.speak(speech);
  }

  const listenButton = (word, className = "listen") =>
    el("button", {
      type: "button",
      class: className,
      svg: ICONS.listen,
      "aria-label": `Listen to ${word.korean}`,
      onclick: (event) => {
        event.stopPropagation();
        say(word.korean);
      },
    });

  function playSound(isCorrect) {
    if (!quiz.soundOn) return;
    const sound = document.getElementById(
      isCorrect ? "correct-sound" : "incorrect-sound",
    );
    sound.currentTime = 0;
    sound.play().catch((error) => {
      console.error("Error playing sound:", error);
    });
  }

  function soundToggle() {
    const label = () => (quiz.soundOn ? "Turn sounds off" : "Turn sounds on");
    const toggle = el("button", {
      type: "button",
      class: "round",
      svg: quiz.soundOn ? ICONS.soundOn : ICONS.soundOff,
      "aria-label": label(),
      onclick: () => {
        quiz.soundOn = !quiz.soundOn;
        quiz.save();
        toggle.innerHTML = quiz.soundOn ? ICONS.soundOn : ICONS.soundOff;
        toggle.setAttribute("aria-label", label());
      },
    });
    return toggle;
  }

  // ---------- Screens ----------

  // Each screen can listen for keys; leaving the screen stops it.
  let onKey = null;
  document.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    onKey?.(event);
  });

  function show(...children) {
    onKey = null;
    document.querySelector("dialog[open]")?.close();
    view.className = "";
    view.replaceChildren(...children.flat().filter(Boolean));
  }

  const goTo = (hash) => {
    if (window.location.hash === hash) route();
    else window.location.hash = hash;
  };

  function route() {
    synth?.cancel();
    const name = window.location.hash.slice(1);
    const stop = name.startsWith("stop-") && quiz.getStop(name.slice(5));
    if (stop) showStop(stop);
    else if (name === "ride" && quiz.ride) showRide();
    else if (name === "test") showTest();
    else showMap();
    window.scrollTo(0, 0);
    // Leave the focus alone if the new screen put it in a text box.
    if (!view.contains(document.activeElement)) {
      view.focus({ preventScroll: true });
    }
  }

  function startRide(begin) {
    begin();
    goTo("#ride");
  }

  // The coloured band with a white plate, like the signs on a Seoul platform.
  function platformSign(stop, { before, after, title = "h1" } = {}) {
    const number = quiz.stops.indexOf(stop) + 1;
    const neighbor = (other, side) =>
      other
        ? el(
            "a",
            { class: `neighbor ${side}`, href: `#stop-${other.id}` },
            side === "before" && drawing(ICONS.back, "chevron"),
            el(
              "span",
              {},
              korean(other.korean),
              el("small", {}, other.english),
            ),
            side === "after" && drawing(ICONS.next, "chevron"),
          )
        : el("span", { class: `neighbor ${side}` });
    return el(
      "div",
      { class: "sign", style: lineStyle(stop) },
      neighbor(before, "before"),
      el(
        title,
        { class: "plate" },
        number > 0 && el("span", { class: "plate-number" }, number),
        el(
          "span",
          { class: "plate-name" },
          korean(stop.korean),
          el("small", {}, stop.english),
        ),
      ),
      neighbor(after, "after"),
    );
  }

  const topBar = (...extra) =>
    el(
      "nav",
      { class: "top-bar" },
      el(
        "a",
        { class: "back-link", href: "#map" },
        drawing(ICONS.back, "chevron"),
        "Map",
      ),
      el("span", { class: "spacer" }),
      ...extra,
      soundToggle(),
    );

  // Three dots: read, find, build.
  const levelDots = (level) =>
    el(
      "span",
      {
        class: "dots",
        role: "img",
        "aria-label": `${level} of ${MASTERED} steps done`,
      },
      STEPS.map((step, i) => el("i", { class: i < level && "on" })),
    );

  const stampBadge = (stop, isEarned) =>
    el("span", {
      class: isEarned ? "stamp earned" : "stamp",
      svg: Art.stamp(stop),
    });

  // ---------- Map ----------

  function showMap() {
    const stats = quiz.getOverallStats();
    const nextStop = quiz.getNextStop();
    const lostCount = quiz.getLostWords().length;
    const isRiding = quiz.ride && !quiz.isRideFinished();

    let mainAction;
    if (isRiding) {
      const place = quiz.ride.stopId
        ? quiz.getStop(quiz.ride.stopId).english
        : LOST_OFFICE.english;
      mainAction = el(
        "a",
        { class: "button big", href: "#ride" },
        `Keep riding: ${place}`,
      );
    } else if (nextStop) {
      mainAction = el(
        "a",
        { class: "button big", href: `#stop-${nextStop.id}` },
        stats.percent === 0
          ? `Start at ${nextStop.english}`
          : `Next stop: ${nextStop.english}`,
      );
    } else {
      mainAction = el(
        "a",
        { class: "button big", href: "#test" },
        "Take the practice test",
      );
    }

    const hero = el(
      "header",
      { class: "hero", style: lineStyle(nextStop || quiz.stops[0]) },
      el(
        "div",
        { class: "hero-text" },
        el("h1", {}, "Hangul Line ", korean("한글선")),
        el(
          "p",
          {},
          stats.stamps === quiz.stops.length
            ? `Every stamp is yours. You know all ${stats.total} words!`
            : `${stats.total} Korean words, ${quiz.stops.length} stops. Learn every word at a stop to get its stamp.`,
        ),
        mainAction,
      ),
      el("div", { class: "hero-corner" }, soundToggle()),
      el(
        "div",
        { class: "hero-art" },
        drawing(Art.scene(), "scene-wrap"),
        el("span", {
          class: "hero-train",
          style: { "--at": stats.percent / 100 },
          svg: Art.train(4),
          "aria-hidden": "true",
        }),
      ),
    );

    const map = el(
      "section",
      { class: "band map-band" },
      el(
        "div",
        { class: "section-head" },
        el("h2", {}, "The line"),
        el(
          "p",
          {},
          el("b", {}, stats.stamps),
          ` of ${quiz.stops.length} stamps, `,
          el("b", {}, stats.mastered),
          ` of ${stats.total} words`,
        ),
      ),
      el(
        "ol",
        { class: "line-map" },
        quiz.stops.map((stop, i) => mapStop(stop, i, stop === nextStop)),
      ),
    );

    const lost = el(
      "section",
      { class: "panel lost-panel" },
      el("h2", {}, "Lost & Found ", korean("분실물센터")),
      el(
        "p",
        {},
        lostCount === 0
          ? "Nothing here. Words you miss twice get dropped off at this office."
          : lostCount === 1
            ? "1 word is waiting to be picked up. Find it and build it to bring it home."
            : `${lostCount} words are waiting to be picked up. Find and build each one to bring it home.`,
      ),
      lostCount > 0 &&
        el(
          "ul",
          { class: "tags" },
          quiz
            .getLostWords()
            .slice(0, 8)
            .map((word) => el("li", { lang: "ko" }, word.korean)),
          lostCount > 8 && el("li", { class: "more" }, `+${lostCount - 8}`),
        ),
      lostCount > 0 &&
        button("Pick up lost words", () =>
          startRide(() => quiz.startLostRide()),
        ),
    );

    const hasOpenTest = quiz.test && !quiz.test.marks;
    const test = el(
      "section",
      { class: "panel test-panel" },
      el("h2", {}, "Practice test ", korean("시험")),
      el(
        "p",
        {},
        hasOpenTest
          ? `You have a test open. You're on question ${quiz.test.index + 1} of ${quiz.test.words.length}.`
          : "Just like the paper one: all the words mixed up, type each answer, see your score at the end.",
      ),
      el(
        "a",
        { class: "button", href: "#test" },
        hasOpenTest ? "Go back to the test" : "Set up a test",
      ),
    );

    const resetDialog = el(
      "dialog",
      { "aria-labelledby": "reset-title" },
      el("h2", { id: "reset-title" }, "Erase everything?"),
      el(
        "p",
        {},
        `This clears ${stats.stamps} stamps and ${stats.mastered} learned words on this device. You can't undo it.`,
      ),
      el(
        "div",
        { class: "row" },
        button("Keep my progress", () => resetDialog.close()),
        button(
          "Erase it",
          () => {
            quiz.reset();
            resetDialog.close();
            route();
          },
          "button quiet danger",
        ),
      ),
    );

    show(
      hero,
      map,
      el("div", { class: "panels" }, lost, test),
      el(
        "footer",
        { class: "band footer" },
        el(
          "p",
          {},
          "Progress is saved on this device. ",
          el(
            "span",
            { class: "no-voice-note" },
            "Listen buttons show up on devices with a Korean voice. ",
          ),
        ),
        button("Erase progress", () => resetDialog.showModal(), "text-button"),
      ),
      resetDialog,
    );
  }

  function mapStop(stop, index, isNext) {
    const stats = quiz.getStopStats(stop);
    let status = `${stats.total} words`;
    if (stats.hasStamp) status = "Stamp earned";
    else if (stats.isStarted) status = `${stats.percent}% done`;
    return el(
      "li",
      {
        class: `map-stop${isNext ? " is-next" : ""}${stats.hasStamp ? " is-done" : ""}`,
        style: lineStyle(stop),
      },
      el(
        "a",
        { href: `#stop-${stop.id}` },
        el("span", { class: "node" }, stampBadge(stop, stats.hasStamp)),
        el(
          "span",
          { class: "map-text" },
          el(
            "span",
            { class: "map-name" },
            el("span", { class: "number" }, index + 1),
            korean(stop.korean),
            " ",
            el("small", {}, stop.english),
          ),
          el("strong", {}, stop.theme),
          el(
            "span",
            { class: "status" },
            el(
              "span",
              { class: "meter", "aria-hidden": "true" },
              el("i", { style: { width: `${stats.percent}%` } }),
            ),
            status,
          ),
        ),
        el(
          "span",
          { class: "map-words", lang: "ko" },
          stop.words.map((word) => word.korean).join("  "),
        ),
      ),
    );
  }

  // ---------- Stop ----------

  function showStop(stop) {
    const index = quiz.stops.indexOf(stop);
    const stats = quiz.getStopStats(stop);
    const isThisRide = quiz.ride?.stopId === stop.id && !quiz.isRideFinished();

    let rideLabel = "Start riding";
    if (isThisRide) rideLabel = "Keep riding";
    else if (stats.hasStamp) rideLabel = "Ride again for practice";
    else if (stats.isStarted) rideLabel = "Ride";

    const board = el("ul", { class: "word-board" });
    stop.words.forEach((word) => {
      const row = el(
        "li",
        {
          onclick: () => row.classList.toggle("peek"),
        },
        el("span", { class: "side-korean", lang: "ko" }, word.korean),
        el(
          "span",
          { class: "side-english" },
          word.english,
          word.note && el("small", {}, word.note),
        ),
        levelDots(quiz.getLevel(word.korean)),
        listenButton(word),
      );
      board.append(row);
    });

    const covers = [
      ["", "Show both"],
      ["cover-english", "Cover English"],
      ["cover-korean", "Cover Korean"],
    ];
    const coverHint = el(
      "p",
      { class: "hint", hidden: true },
      "Say it out loud, then tap a word to check.",
    );
    const coverPicker = picker(
      "Cover part of the list",
      covers,
      "",
      (value) => {
        board.className = `word-board ${value}`;
        coverHint.hidden = value === "";
        board
          .querySelectorAll(".peek")
          .forEach((row) => row.classList.remove("peek"));
      },
    );

    show(
      el(
        "div",
        { class: "station", style: lineStyle(stop) },
        topBar(),
        platformSign(stop, {
          before: quiz.stops[index - 1],
          after: quiz.stops[index + 1],
        }),
        el(
          "div",
          { class: "band stop-page" },
          el(
            "section",
            { class: "stop-intro" },
            stampBadge(stop, stats.hasStamp),
            el("h2", {}, stop.theme),
            el("p", {}, stop.about),
            el(
              "ol",
              { class: "steps" },
              el(
                "li",
                {},
                el("b", {}, "Read it. "),
                "Pick what the Korean means.",
              ),
              el(
                "li",
                {},
                el("b", {}, "Find it. "),
                "Pick the right Korean word.",
              ),
              el(
                "li",
                {},
                el("b", {}, "Build it. "),
                "Put the letters together.",
              ),
            ),
            button(
              rideLabel,
              () =>
                isThisRide
                  ? goTo("#ride")
                  : startRide(() => quiz.startStopRide(stop.id)),
              "button big",
            ),
          ),
          el(
            "section",
            { class: "stop-words" },
            el(
              "div",
              { class: "section-head" },
              el("h2", {}, "Look over the words"),
              coverPicker,
            ),
            coverHint,
            board,
          ),
        ),
      ),
    );
  }

  // A row of choices where one is always on.
  function picker(label, options, selected, onPick) {
    const group = el("div", {
      class: "picker",
      role: "group",
      "aria-label": label,
    });
    options.forEach(([value, text]) => {
      const option = button(
        text,
        () => {
          group
            .querySelectorAll("button")
            .forEach((other) =>
              other.setAttribute("aria-pressed", String(other === option)),
            );
          onPick(value);
        },
        "",
        { "aria-pressed": String(value === selected) },
      );
      group.append(option);
    });
    return group;
  }

  // ---------- Ride ----------

  const rideStop = () => quiz.getStop(quiz.ride.stopId) || LOST_OFFICE;

  function showRide() {
    if (quiz.isRideFinished()) {
      showArrival();
      return;
    }

    const stop = rideStop();
    const question = quiz.getQuestion();
    const { word, kind } = question;

    const train = el("span", {
      class: "ride-train",
      style: { "--at": quiz.getRidePercent() / 100 },
      svg: Art.train(1),
    });
    const track = el(
      "div",
      {
        class: "ride-track",
        role: "img",
        "aria-label": "How far along you are",
      },
      train,
    );

    const feedback = el("div", { class: "feedback", hidden: true });
    const showMe = button("Show me", () => finish(null), "text-button show-me");
    const isKoreanPrompt = kind === "read";

    const prompt = el(
      "div",
      {
        class: `prompt ${isKoreanPrompt ? "prompt-korean" : "prompt-english"}`,
      },
      el("h2", {}, STEP_LABELS[kind]),
      el(
        "p",
        { class: "prompt-word", lang: isKoreanPrompt ? "ko" : "en" },
        isKoreanPrompt ? word.korean : word.english,
      ),
      isKoreanPrompt && listenButton(word, "listen listen-big"),
    );

    let isAnswered = false;
    let markAnswer = () => {};
    let nextButton;

    function finish(answer) {
      if (isAnswered) return;
      isAnswered = true;
      const result = quiz.answerQuestion(question, answer);
      playSound(result.isCorrect);
      markAnswer(answer, result.isCorrect);
      showMe.hidden = true;
      train.style.setProperty("--at", quiz.getRidePercent() / 100);

      nextButton = button(
        quiz.isRideFinished() ? "Arrive" : "Next",
        () => route(),
        "button big",
      );
      const built =
        !result.isCorrect && kind === "build" && answer
          ? el("p", { class: "yours" }, "You built ", korean(answer))
          : null;
      const headline = result.isCorrect
        ? "That's right!"
        : answer === null
          ? "Here it is. You'll see it again soon."
          : "Not quite. You'll see it again soon.";
      feedback.classList.add(result.isCorrect ? "is-right" : "is-wrong");
      feedback.append(
        el(
          "div",
          { class: "feedback-inner" },
          el(
            "div",
            { class: "feedback-text" },
            el(
              "h3",
              {},
              drawing(result.isCorrect ? ICONS.right : ICONS.wrong, "mark"),
              headline,
            ),
            el(
              "p",
              { class: "pair" },
              korean(word.korean),
              listenButton(word),
              el("span", {}, word.english),
            ),
            built,
            word.note && el("p", { class: "note" }, word.note),
          ),
          nextButton,
        ),
      );
      feedback.hidden = false;
      view.classList.add("has-feedback");
      announce(`${headline} ${word.korean} means ${word.english}`);
      nextButton.focus({ preventScroll: true });
    }

    const area =
      kind === "build"
        ? buildArea(question, finish)
        : choiceArea(question, finish);
    markAnswer = area.markAnswer;

    show(
      el(
        "div",
        { class: "station", style: lineStyle(stop) },
        topBar(showMe),
        platformSign(stop, { title: "div" }),
        track,
        el("div", { class: "band ride-page" }, prompt, area.node),
        feedback,
      ),
    );

    onKey = (event) => {
      // Enter or space on a focused button already clicks it.
      const isOnControl = event.target.closest("button, a");
      if (isOnControl && (event.key === "Enter" || event.key === " ")) return;
      // Answering puts the focus on Next, and the same Enter would press that too.
      if (event.key === "Enter") event.preventDefault();
      if (isAnswered) {
        if (event.key === "Enter") nextButton.click();
        return;
      }
      area.onKey(event);
    };
  }

  function choiceArea(question, finish) {
    const isEnglish = question.kind === "read";
    const buttons = question.choices.map((choice) =>
      button(
        isEnglish ? choice.english : choice.korean,
        () => finish(choice.korean),
        `choice ${isEnglish ? "choice-english" : "choice-korean"}`,
        { lang: isEnglish ? "en" : "ko" },
      ),
    );
    return {
      node: el("div", { class: "choices" }, buttons),
      onKey: (event) => buttons[Number(event.key) - 1]?.click(),
      markAnswer: (answer) => {
        buttons.forEach((node, i) => {
          const choice = question.choices[i];
          node.disabled = true;
          if (choice === question.word) node.classList.add("is-right");
          else if (choice.korean === answer) node.classList.add("is-wrong");
        });
      },
    };
  }

  // Tiles snap together into syllable blocks as they are tapped.
  function buildArea(question, finish) {
    const target = question.word.korean;
    const placed = []; // tile numbers, in the order they were tapped
    const blocks = el("div", { class: "blocks", lang: "ko" });
    const letters = () => placed.map((i) => question.tiles[i]);

    const tiles = question.tiles.map((letter, i) =>
      button(letter, () => place(i), "tile", { lang: "ko" }),
    );
    const undo = button("Undo", () => remove(1), "button quiet");
    const clear = button(
      "Start over",
      () => remove(placed.length),
      "button quiet",
    );
    const check = button(
      "Check",
      () => finish(Hangul.compose(letters())),
      "button big",
    );

    function place(i) {
      if (placed.includes(i)) return;
      placed.push(i);
      draw();
      // A used tile can't keep the focus, and keys typed next would be lost.
      if (document.activeElement === tiles[i])
        view.focus({ preventScroll: true });
    }

    function remove(count) {
      placed.splice(placed.length - count, count);
      draw();
    }

    function draw() {
      const built = [...Hangul.compose(letters())];
      let used = 0;
      const cells = [...target].map((char) => {
        if (char === " ") return el("span", { class: "block-gap" });
        if (!Hangul.isSyllable(char)) {
          return el("span", { class: "block-mark" }, char);
        }
        const text = built[used++] || "";
        const isCurrent = used === Math.max(1, built.length);
        return el(
          "span",
          {
            class: `block${text ? " filled" : ""}${isCurrent ? " current" : ""}`,
          },
          text,
        );
      });
      // Extra letters can spill past the word; show them so they can be undone.
      built.slice(used).forEach((text) => {
        cells.push(el("span", { class: "block filled spill" }, text));
      });
      blocks.replaceChildren(...cells);
      tiles.forEach((tile, i) => {
        tile.disabled = placed.includes(i);
      });
      undo.disabled = clear.disabled = check.disabled = placed.length === 0;
    }

    draw();
    return {
      node: el(
        "div",
        { class: "builder" },
        blocks,
        el("div", { class: "tiles" }, tiles),
        el("div", { class: "row builder-actions" }, undo, clear, check),
      ),
      onKey: (event) => {
        if (event.key === "Backspace" && placed.length) remove(1);
        else if (event.key === "Enter" && placed.length) check.click();
        else {
          const letter = Hangul.letterForKey(event.code, event.shiftKey);
          const i = question.tiles.findIndex(
            (tile, n) => tile === letter && !placed.includes(n),
          );
          if (i >= 0) place(i);
        }
      },
      markAnswer: (answer, isCorrect) => {
        blocks.classList.add(isCorrect ? "is-right" : "is-wrong");
        [...tiles, undo, clear, check].forEach((node) => {
          node.disabled = true;
        });
      },
    };
  }

  // ---------- Arrival ----------

  function showArrival() {
    const { ride } = quiz;
    const stop = rideStop();
    const isLostRide = ride.mode === "lost";
    const firstTry = ride.words.length - ride.missed.length;
    const nextStop = quiz.getNextStop();
    const lostCount = quiz.getLostWords().length;

    let title;
    let text;
    const actions = [];
    const leaveTo = (hash) => () => {
      quiz.endRide();
      goTo(hash);
    };
    const mapButton = button(
      "Back to the map",
      leaveTo("#map"),
      "button quiet",
    );

    if (ride.isStampEarned) {
      title = `You earned the ${stop.english} stamp!`;
      text = `You can read, find and build all ${stop.words.length} words here.`;
      actions.push(
        nextStop
          ? button(
              `Next stop: ${nextStop.english}`,
              leaveTo(`#stop-${nextStop.id}`),
              "button big",
            )
          : button("Take the practice test", leaveTo("#test"), "button big"),
      );
    } else if (isLostRide) {
      title = `${ride.words.length} ${ride.words.length === 1 ? "word is" : "words are"} back home`;
      text =
        lostCount > 0
          ? `${lostCount} more in the Lost & Found.`
          : "The Lost & Found is empty.";
      if (lostCount > 0) {
        actions.push(
          button(
            "Pick up more",
            () => startRide(() => quiz.startLostRide()),
            "button big",
          ),
        );
      }
    } else if (ride.mode === "review") {
      title = `${firstTry} of ${ride.words.length} built on the first try`;
      text = ride.missed.length
        ? "The ones you missed are in the Lost & Found."
        : "You still know every one.";
    } else {
      title = `${firstTry} of ${ride.words.length} right on the first try`;
      const stats = quiz.getStopStats(stop);
      text = `This stop is ${stats.percent}% done. Keep riding to earn the stamp.`;
      actions.push(
        button(
          "Ride again",
          () => startRide(() => quiz.startStopRide(stop.id)),
          "button big",
        ),
      );
    }

    show(
      el(
        "div",
        { class: "station", style: lineStyle(stop) },
        topBar(),
        platformSign(stop, { title: "div" }),
        el(
          "div",
          { class: "band arrival" },
          !isLostRide &&
            el(
              "div",
              { class: `stamp-spot${ride.isStampEarned ? " thunk" : ""}` },
              stampBadge(stop, quiz.getStopStats(stop).hasStamp),
            ),
          el("h1", {}, title),
          el("p", {}, text),
          el("div", { class: "row" }, ...actions, mapButton),
          el(
            "ul",
            { class: "arrival-words" },
            ride.words.map((name) => {
              const word = quiz.byKorean.get(name);
              const wasMissed = ride.missed.includes(name);
              return el(
                "li",
                { class: wasMissed && "was-missed" },
                korean(name),
                el("span", {}, word.english),
                wasMissed && el("em", {}, "missed"),
                levelDots(quiz.getLevel(name)),
              );
            }),
          ),
        ),
      ),
    );
    announce(title);
  }

  // ---------- Practice test ----------

  function showTest() {
    if (!quiz.test) showTestSetup();
    else if (quiz.test.marks) showTestResults();
    else showTestQuestion();
  }

  function testPage(...children) {
    show(
      el(
        "div",
        { class: "station test" },
        topBar(),
        el("div", { class: "band" }, ...children),
      ),
    );
  }

  function showTestSetup() {
    let direction = "toKorean";
    let length = 20;
    const total = quiz.words.length;
    const lengths = [10, 20, 50]
      .filter((count) => count < total)
      .map((count) => [count, String(count)]);
    testPage(
      el(
        "div",
        { class: "test-setup" },
        el("h1", {}, "Practice test ", korean("시험")),
        el(
          "p",
          {},
          "Words come from every stop, in a new order each time. You won't see what's right until the end.",
        ),
        el("h2", {}, "Which way?"),
        picker(
          "Which way?",
          [
            ["toKorean", "English → Korean"],
            ["toEnglish", "Korean → English"],
          ],
          direction,
          (value) => {
            direction = value;
          },
        ),
        el("h2", {}, "How many words?"),
        picker(
          "How many words?",
          [...lengths, [total, `All ${total}`]],
          length,
          (value) => {
            length = value;
          },
        ),
        button(
          "Start the test",
          () => {
            quiz.startTest(direction, length);
            route();
          },
          "button big",
        ),
      ),
    );
  }

  function showTestQuestion() {
    const { words, answers, index, direction } = quiz.test;
    const word = quiz.byKorean.get(words[index]);
    const isLast = index === words.length - 1;
    const move = (change) => {
      quiz.moveTest(change);
      route();
    };
    const submit = () => {
      const blanks = quiz.test.answers.filter(
        (answer) => !answer.trim(),
      ).length;
      if (!isLast) move(1);
      else if (blanks > 0) {
        blankCount.textContent =
          blanks === 1 ? "1 answer is blank." : `${blanks} answers are blank.`;
        blankDialog.showModal();
      } else finishTest();
    };
    const finishTest = () => {
      quiz.finishTest();
      route();
    };

    const blankCount = el("p");
    const blankDialog = el(
      "dialog",
      { "aria-labelledby": "blank-title" },
      el("h2", { id: "blank-title" }, "Hand it in?"),
      blankCount,
      el(
        "div",
        { class: "row" },
        button("Fill in blanks", () => {
          const firstBlank = quiz.test.answers.findIndex((a) => !a.trim());
          move(firstBlank - quiz.test.index);
        }),
        button("Hand it in", finishTest, "button quiet"),
      ),
    );

    const answerArea =
      direction === "toKorean"
        ? koreanTyper(answers[index], submit)
        : englishTyper(answers[index], submit);

    testPage(
      el(
        "div",
        { class: "test-question" },
        el(
          "p",
          { class: "test-count" },
          `Question ${index + 1} of ${words.length}`,
        ),
        el(
          "div",
          { class: "meter", "aria-hidden": "true" },
          el("i", {
            style: { width: `${(100 * (index + 1)) / words.length}%` },
          }),
        ),
        el(
          "h1",
          {
            class: "test-word",
            lang: direction === "toKorean" ? "en" : "ko",
          },
          direction === "toKorean" ? word.english : word.korean,
        ),
        answerArea.node,
        el(
          "div",
          { class: "row test-actions" },
          button("Back", () => move(-1), "button quiet", {
            disabled: index === 0,
          }),
          button(isLast ? "Hand it in" : "Next", submit, "button big"),
        ),
        blankDialog,
      ),
    );
    answerArea.start();
  }

  function englishTyper(answer, submit) {
    const input = el("input", {
      id: "test-answer",
      type: "text",
      autocomplete: "off",
      autocapitalize: "off",
      spellcheck: "false",
      value: answer,
      oninput: () => quiz.saveTestAnswer(input.value),
      onkeydown: (event) => {
        if (event.key !== "Enter") return;
        event.preventDefault(); // or it would also press a button in the dialog
        submit();
      },
    });
    return {
      node: el(
        "div",
        { class: "english-typer" },
        el("label", { for: "test-answer" }, "Type the English"),
        input,
      ),
      start: () => input.focus({ preventScroll: true }),
    };
  }

  // An on-screen Korean keyboard, so no Korean keyboard needs to be installed.
  // A real keyboard works too: the keys sit where they do on a Korean one.
  function koreanTyper(answer, submit) {
    let letters = answer;
    let isShifted = false;
    const output = el("output", { class: "korean-output", lang: "ko" });
    const keyboard = el("div", { class: "keyboard", lang: "ko" });

    const update = (value) => {
      letters = value;
      quiz.saveTestAnswer(letters);
      draw();
    };
    const type = (letter) => {
      isShifted = false;
      update(letters + letter);
    };
    const erase = () => update([...letters].slice(0, -1).join(""));

    function draw() {
      output.textContent = Hangul.compose(letters);
      const shiftKey = el("button", {
        type: "button",
        class: "key wide",
        "aria-label": "Shift, for double letters",
        "aria-pressed": String(isShifted),
        svg: ICONS.shift,
        onclick: () => {
          isShifted = !isShifted;
          draw();
        },
      });
      const eraseKey = el("button", {
        type: "button",
        class: "key wide",
        "aria-label": "Erase",
        svg: ICONS.erase,
        onclick: erase,
      });
      const rows = Hangul.KEYBOARD.map((row) =>
        row.map(([, plain, shifted]) => {
          const letter = (isShifted && shifted) || plain;
          return button(letter, () => type(letter), "key");
        }),
      );
      rows[2] = [shiftKey, ...rows[2], eraseKey];
      rows.push([
        button("space", () => type(" "), "key space", { lang: "en" }),
      ]);
      keyboard.replaceChildren(
        ...rows.map((keys) => el("div", { class: "key-row" }, keys)),
      );
    }

    draw();
    return {
      node: el("div", { class: "korean-typer" }, output, keyboard),
      start: () => {
        onKey = (event) => {
          if (event.target.closest("dialog")) return;
          const letter = Hangul.letterForKey(event.code, event.shiftKey);
          if (event.key === "Backspace") erase();
          else if (
            event.key === "Enter" &&
            !event.target.closest("button, a")
          ) {
            event.preventDefault();
            submit();
          } else if (letter) type(letter);
          else if (event.key === " " && !event.target.closest("button, a")) {
            event.preventDefault();
            type(" ");
          }
        };
      },
    };
  }

  function showTestResults() {
    const { words, answers, marks, direction } = quiz.test;
    const isToKorean = direction === "toKorean";
    const score = el("h1", { class: "score" });
    const summary = el("p");

    const updateScore = () => {
      const right = quiz.getTestScore();
      const missed = words.length - right;
      score.textContent = `${right} out of ${words.length}`;
      summary.textContent =
        missed === 0
          ? "A perfect score!"
          : `${missed === 1 ? "The word" : `The ${missed} words`} you missed ${missed === 1 ? "is" : "are"} in the Lost & Found.`;
    };

    const rows = words.map((name, i) => {
      const word = quiz.byKorean.get(name);
      const typed = isToKorean ? Hangul.compose(answers[i]) : answers[i];
      const mark = el("span", { class: "mark" });
      const overrule = button(
        "",
        () => {
          quiz.overruleTestMark(i);
          drawMark();
          updateScore();
        },
        "text-button",
      );
      const row = el(
        "li",
        {},
        el("span", { class: "number" }, i + 1),
        el(
          "span",
          { class: "asked", lang: isToKorean ? "en" : "ko" },
          isToKorean ? word.english : word.korean,
        ),
        el(
          "span",
          { class: "typed", lang: isToKorean ? "ko" : "en" },
          typed.trim() || "(blank)",
        ),
        el(
          "span",
          { class: "answer", lang: isToKorean ? "ko" : "en" },
          isToKorean
            ? [word.korean, ...(word.sameAs || [])].join(" / ")
            : word.english,
        ),
        mark,
        overrule,
      );
      // Only answers first marked wrong can be overruled (and put back).
      overrule.hidden = marks[i].isCorrect;
      function drawMark() {
        const { isCorrect } = marks[i];
        row.className = isCorrect ? "is-right" : "is-wrong";
        mark.innerHTML = isCorrect ? ICONS.right : ICONS.wrong;
        mark.setAttribute("role", "img");
        mark.setAttribute("aria-label", isCorrect ? "Right" : "Wrong");
        overrule.textContent = isCorrect ? "Undo" : "Count it";
      }
      drawMark();
      return row;
    });

    updateScore();
    testPage(
      el(
        "div",
        { class: "test-results" },
        score,
        summary,
        el(
          "div",
          { class: "row" },
          button(
            "New test",
            () => {
              quiz.endTest();
              route();
            },
            "button big",
          ),
          button(
            "Back to the map",
            () => {
              quiz.endTest();
              goTo("#map");
            },
            "button quiet",
          ),
        ),
        el(
          "p",
          { class: "hint" },
          "Grown-ups: any reasonable answer counts. Tap “Count it” if the marking was too strict.",
        ),
        el("ol", { class: "result-list" }, rows),
      ),
    );
  }

  // ---------- Start ----------

  function showLoadError() {
    const isFile = window.location.protocol === "file:";
    show(
      el(
        "p",
        { class: "loading" },
        isFile
          ? "The words can't load when this page is opened straight from a folder. Run “python3 -m http.server” in the folder, then open http://localhost:8000."
          : "The words didn't load. Check your connection and refresh the page.",
      ),
    );
  }

  try {
    const response = await fetch("data/words.json");
    if (!response.ok) throw new Error(`words.json returned ${response.status}`);
    quiz.load(await response.json());
  } catch (error) {
    console.error("Error loading words:", error);
    showLoadError();
    return;
  }

  try {
    // Progress from the old quiz, which this one replaced.
    window.localStorage.removeItem("quizState");
  } catch (error) {
    console.error("Could not clear the old quiz's progress:", error);
  }

  updateVoice();
  synth?.addEventListener?.("voiceschanged", updateVoice);
  window.addEventListener("hashchange", route);
  route();
});
