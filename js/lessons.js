// lessons.js
// Lessons with a neighbor, opening gifts, and the practice test.
function lessonScreens(game) {
  const { quiz, wardrobe } = game;
  const {
    el,
    korean,
    drawing,
    button,
    link,
    picker,
    listenButton,
    withKorean,
  } = UI;
  const { ICONS } = Art;

  const BLOOMS = ["#ff9dbb", "#ffd866", "#c8b4f6", "#93d0f7", "#ff9c86"];
  const CHEERS = [
    "That's right!",
    "You got it!",
    "Yes, perfect!",
    "Wow, nice one!",
  ];

  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  // Who is teaching: the neighbor at a place, or Kkami for washed-up words.
  function getHost() {
    const place = quiz.getPlace(quiz.lesson.placeId);
    return place
      ? { ...place.neighbor, color: place.color }
      : { ...game.shopkeeper, color: "#93d0f7" };
  }

  function startLesson(placeId) {
    quiz.startLesson(placeId);
    game.goTo("#lesson");
  }

  function startLostLesson() {
    quiz.startLostLesson();
    game.goTo("#lesson");
  }

  // ---------- A question ----------

  function showLesson() {
    if (!quiz.lesson) {
      game.goTo("#map");
      return;
    }
    if (quiz.isLessonFinished()) {
      showLessonEnd();
      return;
    }

    const { lesson } = quiz;
    const host = getHost();
    const question = quiz.getQuestion();
    const { word, kind } = question;
    const isKoreanPrompt = kind === "read";

    const flowers = el("div", { class: "flowers", role: "img" });
    const drawFlowers = () => {
      const done = quiz.getLessonDoneCount();
      flowers.setAttribute(
        "aria-label",
        `${done} of ${lesson.words.length} words done`,
      );
      flowers.innerHTML = lesson.words
        .map((_, i) => Art.bloom(i < done, BLOOMS[i % BLOOMS.length]))
        .join("");
    };
    drawFlowers();

    const teacher = drawing(game.drawNeighbor(host), "teacher");
    const bubble = el(
      "div",
      { class: "bubble ask", style: { "--tag": host.color } },
      el("span", { class: "name-tag" }, host.name, " ", korean(host.korean)),
      el("h1", { class: "ask-label" }, UI.STEP_TEXT[kind].ask),
      isKoreanPrompt && listenButton(word.korean, "listen listen-big"),
      el(
        "p",
        {
          class: `ask-word ${isKoreanPrompt ? "in-korean" : "in-english"}${word.korean.length > 5 ? " is-long" : ""}`,
          lang: isKoreanPrompt ? "ko" : "en",
        },
        isKoreanPrompt ? word.korean : word.english,
      ),
    );

    const feedback = el("div", { class: "feedback", hidden: true });
    const showMe = button("Show me", () => finish(null), "text-button show-me");
    const area =
      kind === "build"
        ? buildArea(question, finish)
        : choiceArea(question, finish);

    let isAnswered = false;
    let nextButton;

    function finish(answer) {
      if (isAnswered) return;
      isAnswered = true;
      const result = quiz.answerQuestion(question, answer);
      const { isCorrect } = result;

      let coins = 0;
      if (result.isWordDone) {
        coins = lesson.mode === "lost" ? COINS.lostWord : COINS.word;
      }
      if (result.isPerfect) lesson.bonus = COINS.perfect;
      lesson.coins = (lesson.coins || 0) + coins + (lesson.bonus || 0);
      quiz.save();
      wardrobe.earn(coins + (lesson.bonus || 0));
      if (result.isLessonFinished) wardrobe.collect(quiz.getEarnedGifts());

      UI.playAnswerSound(isCorrect);
      area.markAnswer(answer, isCorrect);
      showMe.hidden = true;
      drawFlowers();
      game.updateCoins();
      if (isCorrect) {
        teacher.innerHTML = game.drawNeighbor(host, {
          mood: "joy",
          pose: "cheer",
        });
        UI.replay(teacher, "jump");
      }
      showFeedback(answer, result, coins);
    }

    function showFeedback(
      answer,
      { isCorrect, isWordDone, isLessonFinished },
      coins,
    ) {
      const headline = isCorrect
        ? isWordDone
          ? pick(CHEERS)
          : "Yes! Now build it to bring it home."
        : answer === null
          ? "Here it is. We'll try it again soon."
          : "Not quite. We'll try it again soon.";
      const built =
        !isCorrect && kind === "build" && answer
          ? el("p", { class: "yours" }, "You built ", korean(answer))
          : null;

      nextButton = button(
        isLessonFinished ? "Finish" : "Next",
        () => game.refresh(),
        "button big",
      );
      feedback.classList.add(isCorrect ? "is-right" : "is-wrong");
      feedback.replaceChildren(
        el(
          "div",
          { class: "feedback-inner" },
          drawing(
            game.drawPlayer(
              isCorrect
                ? { pose: "cheer", mood: "joy" }
                : { pose: "shy", mood: "oops" },
            ),
            `feedback-player${isCorrect ? " jump" : ""}`,
          ),
          el(
            "div",
            {},
            el(
              "h2",
              {},
              drawing(isCorrect ? ICONS.right : ICONS.wrong, "mark"),
              el(
                "span",
                {},
                headline,
                " ",
                coins > 0 &&
                  el(
                    "span",
                    { class: "plus-coins" },
                    `+${coins}`,
                    drawing(Art.coin, "coin-spot"),
                  ),
              ),
            ),
            el(
              "p",
              { class: "pair" },
              korean(word.korean),
              listenButton(word.korean),
              el("span", {}, word.english),
            ),
            built,
            word.note && el("p", { class: "note" }, ...withKorean(word.note)),
          ),
          nextButton,
        ),
      );
      feedback.hidden = false;
      feedback.parentElement.classList.add("is-answered");
      UI.announce(`${headline} ${word.korean} means ${word.english}`);
      nextButton.focus({ preventScroll: true });
    }

    game.show(
      el(
        "div",
        { class: "lesson", style: { "--place": host.color } },
        game.topBar({ back: "#map", middle: flowers }),
        el(
          "div",
          { class: "lesson-body" },
          el("div", { class: "asker" }, teacher, bubble),
          area.node,
          showMe,
        ),
        feedback,
      ),
    );

    game.setKeys((event) => {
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
    });
  }

  function choiceArea(question, finish) {
    const isEnglish = question.kind === "read";
    const buttons = question.choices.map((choice) =>
      button(
        isEnglish ? choice.english : choice.korean,
        () => finish(choice.korean),
        `choice ${isEnglish ? "in-english" : "in-korean"}`,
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
      if (document.activeElement === tiles[i]) game.focusView();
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

  // ---------- The end of a lesson ----------

  function showLessonEnd() {
    const { lesson } = quiz;
    const host = getHost();
    const place = quiz.getPlace(lesson.placeId);
    const total = lesson.words.length;
    const firstTry = total - lesson.missed.length;
    const stats = place && quiz.getPlaceStats(place);
    const isStepDone = stats && stats.finishedSteps > lesson.step;

    let title = `${total} ${total === 1 ? "word is" : "words are"} back home!`;
    if (lesson.mode === "review") title = "Great practice!";
    if (lesson.mode === "place") {
      title = isStepDone
        ? `You finished “${UI.STEP_TEXT[STEPS[lesson.step]].name}”!`
        : `${stats.total - stats.ready} more words before your gift`;
    }

    const leaveTo = (hash) => () => {
      quiz.endLesson();
      game.goTo(hash);
    };

    // What to do next, once any gifts are open.
    function nextActions() {
      const nextPlace = quiz.getNextPlace();
      const lostCount = quiz.getLostWords().length;
      const actions = [];
      if (lesson.mode === "lost" && lostCount > 0) {
        actions.push(
          button("Pick up more bottles", startLostLesson, "button big"),
        );
      } else if (lesson.mode === "place" && !stats.isDone) {
        actions.push(
          button(
            `Next: ${UI.STEP_TEXT[STEPS[stats.finishedSteps]].name}`,
            () => startLesson(place.id),
            "button big",
          ),
        );
      } else if (nextPlace) {
        actions.push(
          button(
            `Visit ${nextPlace.neighbor.name}`,
            leaveTo(`#place-${nextPlace.id}`),
            "button big",
          ),
        );
      } else {
        actions.push(
          button("Take the practice test", leaveTo("#test"), "button big"),
        );
      }
      actions.push(
        button("Open my closet", leaveTo("#closet"), "button quiet"),
        button("Back to the island", leaveTo("#map"), "button quiet"),
      );
      return [
        drawing(game.drawPlayer(), "party-player"),
        el("div", { class: "row centered" }, ...actions),
      ];
    }

    const rest = el("div", { class: "gift-spot" });
    const showNext = () => rest.replaceChildren(...nextActions());
    if (wardrobe.gifts.length) {
      rest.append(
        giftBox(host, showNext),
        el(
          "div",
          { class: "row centered later" },
          button("Open it later", leaveTo("#map"), "text-button"),
        ),
      );
    } else showNext();

    game.show(
      el(
        "div",
        { class: "party", style: { "--place": host.color } },
        game.topBar({ back: "#map" }),
        el(
          "div",
          { class: "party-body" },
          el("h1", {}, title),
          el(
            "p",
            { class: "score-line" },
            lesson.mode === "lost"
              ? ""
              : `${firstTry} of ${total} right on the first try. `,
            el("b", {}, `+${lesson.coins || 0}`),
            drawing(Art.coin, "coin-spot"),
            lesson.bonus ? ` with a ${lesson.bonus}-coin perfect bonus!` : "",
          ),
          rest,
          lesson.missed.length > 0 &&
            el(
              "section",
              { class: "missed" },
              el("h2", {}, "Look at these once more"),
              el(
                "ul",
                {},
                lesson.missed.map((name) => {
                  const word = quiz.byKorean.get(name);
                  return el(
                    "li",
                    {},
                    korean(word.korean),
                    listenButton(word.korean),
                    el("span", {}, word.english),
                  );
                }),
              ),
            ),
        ),
      ),
    );
    UI.announce(title);
  }

  // ---------- Gifts ----------

  // Pink paper, or blue where the background is already pink.
  const wrapping = (color) => {
    const [red, green] = [1, 3].map((i) => parseInt(color.slice(i, i + 2), 16));
    return red > 240 && green < 185 ? "#8ccbf2" : "#ff8fb0";
  };

  // A wrapped gift that opens when tapped. Shows waiting gifts one by one, then
  // calls `onDone`.
  function giftBox(giver, onDone) {
    const stage = el("div", { class: "gift-stage" });

    function showWrapped() {
      const box = UI.iconButton(
        Art.gift(wrapping(giver.color)),
        "Open your gift",
        () => {
          if (box.classList.contains("opening")) return;
          box.classList.add("opening");
          UI.chime("gift");
          setTimeout(showItem, UI.prefersLessMotion() ? 0 : 700);
        },
        "gift-button",
      );
      stage.closest(".gift-spot")?.classList.remove("is-open");
      stage.replaceChildren(
        el(
          "p",
          { class: "from" },
          `From ${giver.name}`,
          giver.sound && [": ", korean(giver.sound)],
        ),
        box,
        el("p", { class: "tap-hint" }, "Tap the gift to open it"),
      );
    }

    function showItem() {
      if (!stage.isConnected) return;
      const item = Clothes.get(wardrobe.openGift());
      const wearButton = button(
        "Put it on!",
        () => showWorn(item),
        "button big",
      );
      stage.closest(".gift-spot")?.classList.add("is-open");
      stage.replaceChildren(
        el(
          "div",
          { class: "prize" },
          drawing(Art.burst, "burst-box"),
          drawing(Clothes.icon(item.id), "prize-icon"),
        ),
        UI.itemName(item),
        el(
          "div",
          { class: "row centered" },
          wearButton,
          button("Keep it for later", goOn, "button quiet"),
        ),
      );
      UI.announce(`You got: ${item.english}`);
      wearButton.focus({ preventScroll: true });
    }

    function showWorn(item) {
      wardrobe.wear(item.id);
      UI.chime("pop");
      const moreButton = button(
        wardrobe.gifts.length ? "Open the next gift" : "I love it!",
        goOn,
        "button big",
      );
      stage.replaceChildren(
        el(
          "div",
          { class: "prize" },
          drawing(Art.burst, "burst-box"),
          drawing(
            game.drawPlayer({ pose: "cheer", mood: "joy" }),
            "prize-player pop-in",
          ),
        ),
        UI.itemName(item),
        el("div", { class: "row centered" }, moreButton),
      );
      moreButton.focus({ preventScroll: true });
    }

    function goOn() {
      if (wardrobe.gifts.length) showWrapped();
      else onDone();
    }

    showWrapped();
    return stage;
  }

  // Gifts that were earned earlier and not opened yet.
  function showGift() {
    if (!wardrobe.gifts.length) {
      game.goTo("#map");
      return;
    }
    const count = wardrobe.gifts.length;
    const giver = { name: "your neighbors", color: "#ff9dbb" };
    const spot = el("div", { class: "gift-spot" });
    spot.append(
      giftBox(giver, () =>
        spot.replaceChildren(
          el(
            "div",
            { class: "row centered" },
            link("Back to the island", "#map", "button big"),
            link("Open my closet", "#closet", "button quiet"),
          ),
        ),
      ),
    );
    game.show(
      el(
        "div",
        { class: "party", style: { "--place": giver.color } },
        game.topBar({ back: "#map" }),
        el(
          "div",
          { class: "party-body" },
          el(
            "h1",
            {},
            count === 1 ? "A gift for you!" : `${count} gifts for you!`,
          ),
          el(
            "p",
            { class: "score-line" },
            `You earned ${count === 1 ? "it" : "them"} with everything you've learned.`,
          ),
          spot,
        ),
      ),
    );
  }

  // ---------- Practice test ----------

  function showTest() {
    if (!quiz.test) showTestSetup();
    else if (quiz.test.marks) showTestResults();
    else showTestQuestion();
  }

  const testPage = (...children) =>
    game.show(
      el(
        "div",
        { class: "test-page" },
        game.topBar({ back: "#map" }),
        el("div", { class: "notebook" }, ...children),
      ),
    );

  function showTestSetup() {
    let direction = "toKorean";
    let length = 20;
    const total = quiz.words.length;
    const lengths = [10, 20, 50]
      .filter((count) => count < total)
      .map((count) => [count, String(count)]);

    testPage(
      el("h1", {}, "Practice test ", korean("시험")),
      el(
        "p",
        {},
        "Just like the paper test. Words come from the whole island in a new order, and you see your score at the end.",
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
      el(
        "ul",
        { class: "test-prizes" },
        quiz.prizes.test.map(({ gift, words, percent }) => {
          const item = Clothes.get(gift);
          return el(
            "li",
            { class: wardrobe.owns(gift) && "is-won" },
            drawing(Clothes.icon(gift), "test-prize-icon"),
            el(
              "span",
              {},
              el("b", {}, item.english),
              wardrobe.owns(gift)
                ? "You won this!"
                : `Get ${percent}% or more right on ${words} words or more.`,
            ),
          );
        }),
      ),
      button(
        "Start the test",
        () => {
          quiz.startTest(direction, length);
          game.refresh();
        },
        "button big",
      ),
    );
  }

  function showTestQuestion() {
    const { words, answers, index, direction } = quiz.test;
    const word = quiz.byKorean.get(words[index]);
    const isLast = index === words.length - 1;
    const isToKorean = direction === "toKorean";
    const move = (change) => {
      quiz.moveTest(change);
      game.refresh();
    };
    const finishTest = () => {
      quiz.finishTest();
      wardrobe.earn(quiz.getTestScore() * COINS.word);
      wardrobe.collect(quiz.getTestPrizes());
      game.refresh();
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

    const typer = isToKorean
      ? koreanTyper(answers[index], submit)
      : englishTyper(answers[index], submit);

    testPage(
      el(
        "p",
        { class: "test-count" },
        `Question ${index + 1} of ${words.length}`,
      ),
      el(
        "div",
        { class: "meter", "aria-hidden": "true" },
        el("i", { style: { width: `${(100 * (index + 1)) / words.length}%` } }),
      ),
      el(
        "h1",
        { class: "test-word", lang: isToKorean ? "en" : "ko" },
        isToKorean ? word.english : word.korean,
      ),
      typer.node,
      el(
        "div",
        { class: "row test-actions" },
        button("Back", () => move(-1), "button quiet", {
          disabled: index === 0,
        }),
        button(isLast ? "Hand it in" : "Next", submit, "button big"),
      ),
      blankDialog,
    );
    typer.start();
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
        { class: "typer" },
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
      const shiftKey = UI.iconButton(
        ICONS.shift,
        "Shift, for double letters",
        () => {
          isShifted = !isShifted;
          draw();
        },
        "key wide",
        { "aria-pressed": String(isShifted) },
      );
      const eraseKey = UI.iconButton(ICONS.erase, "Erase", erase, "key wide");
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
      node: el("div", { class: "typer" }, output, keyboard),
      start: () => {
        game.setKeys((event) => {
          if (event.target.closest("dialog")) return;
          const isOnControl = event.target.closest("button, a");
          const letter = Hangul.letterForKey(event.code, event.shiftKey);
          if (event.key === "Backspace") erase();
          else if (event.key === "Enter" && !isOnControl) {
            event.preventDefault();
            submit();
          } else if (letter) type(letter);
          else if (event.key === " " && !isOnControl) {
            event.preventDefault();
            type(" ");
          }
        });
      },
    };
  }

  function showTestResults() {
    const { words, answers, marks, direction } = quiz.test;
    const isToKorean = direction === "toKorean";
    const score = el("h1", { class: "score" });
    const summary = el("p");
    const prizeSpot = el("div");

    const updateScore = () => {
      const right = quiz.getTestScore();
      const missed = words.length - right;
      score.textContent = `${right} out of ${words.length}`;
      summary.replaceChildren(
        el("b", {}, `+${right * COINS.word}`),
        drawing(Art.coin, "coin-spot"),
        missed === 0
          ? " A perfect score!"
          : ` ${missed === 1 ? "The word" : `The ${missed} words`} you missed washed up on the beach in ${missed === 1 ? "a bottle" : "bottles"}.`,
      );
      prizeSpot.replaceChildren(
        wardrobe.gifts.length
          ? el(
              "div",
              { class: "prize-note" },
              drawing(Art.gift(), "prize-note-gift"),
              el("b", {}, "You won a prize!"),
              link("Open it", "#gift", "button"),
            )
          : "",
      );
      game.updateCoins();
    };

    const rows = words.map((name, i) => {
      const word = quiz.byKorean.get(name);
      const typed = isToKorean ? Hangul.compose(answers[i]) : answers[i];
      const mark = el("span", { class: "mark" });
      const overrule = button(
        "",
        () => {
          quiz.overruleTestMark(i);
          wardrobe.earn(marks[i].isCorrect ? COINS.word : -COINS.word);
          wardrobe.collect(quiz.getTestPrizes());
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
    const leaveTo = (hash) => () => {
      quiz.endTest();
      game.goTo(hash);
    };
    testPage(
      score,
      summary,
      prizeSpot,
      el(
        "div",
        { class: "row" },
        button("New test", leaveTo("#test"), "button big"),
        button("Back to the island", leaveTo("#map"), "button quiet"),
      ),
      el(
        "p",
        { class: "hint" },
        "Grown-ups: any reasonable answer counts. Tap “Count it” if the marking was too strict.",
      ),
      el("ol", { class: "result-list" }, rows),
    );
  }

  return {
    showLesson,
    showGift,
    showTest,
    startLesson,
    startLostLesson,
  };
}
