// app.js
// Starts the game, moves between screens, and draws the island and its places.
document.addEventListener("DOMContentLoaded", async () => {
  const { el, korean, drawing, button, iconButton, link, picker, withKorean } =
    UI;
  const { ICONS } = Art;
  const view = document.getElementById("view");

  // Some browsers block storage in private windows. The game still works, but
  // nothing is remembered.
  let storage = { getItem: () => null, setItem: () => {} };
  try {
    window.localStorage.getItem("hangulIsland");
    storage = window.localStorage;
  } catch (error) {
    console.error("Progress can't be saved in this browser:", error);
  }

  const quiz = new Quiz(storage);
  const wardrobe = new Wardrobe(storage);
  UI.useSoundSetting(() => quiz.soundOn);

  // ---------- Things every screen shares ----------

  let onKey = null;
  document.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    onKey?.(event);
  });

  function show(...children) {
    onKey = null;
    document.querySelector("dialog[open]")?.close();
    view.replaceChildren(...children.flat().filter(Boolean));
  }

  const focusView = () => view.focus({ preventScroll: true });

  const goTo = (hash) => {
    if (window.location.hash === hash) route();
    else window.location.hash = hash;
  };

  const outfitOf = (ids) =>
    Object.fromEntries(
      ids.map((id) => [Clothes.get(id).slot, { id, color: 0 }]),
    );
  const drawPlayer = (options = {}) =>
    Character.draw({
      look: wardrobe.look || Character.DEFAULT_LOOK,
      outfit: wardrobe.dressed(),
      ...options,
    });
  const drawNeighbor = (neighbor, options = {}) =>
    Character.draw({
      animal: neighbor.animal,
      outfit: outfitOf(neighbor.outfit),
      ...options,
    });

  function updateCoins() {
    document.querySelectorAll(".coin-count").forEach((node) => {
      if (node.textContent === String(wardrobe.coins)) return;
      node.textContent = wardrobe.coins;
      UI.replay(node.parentElement, "bump");
    });
  }
  const coinChip = () =>
    el(
      "span",
      { class: "coin-chip" },
      drawing(Art.coin, "coin-spot"),
      el("span", { class: "coin-count" }, wardrobe.coins),
      el("span", { class: "visually-hidden" }, "coins"),
    );

  function soundToggle() {
    const label = () => (quiz.soundOn ? "Turn sounds off" : "Turn sounds on");
    const toggle = iconButton(
      quiz.soundOn ? ICONS.soundOn : ICONS.soundOff,
      label(),
      () => {
        quiz.soundOn = !quiz.soundOn;
        quiz.save();
        toggle.innerHTML = quiz.soundOn ? ICONS.soundOn : ICONS.soundOff;
        toggle.setAttribute("aria-label", label());
      },
    );
    return toggle;
  }

  const topBar = ({ back, backLabel = "Island", middle }) =>
    el(
      "div",
      { class: "top-bar" },
      el(
        "a",
        { class: "back-link", href: back },
        drawing(ICONS.back, ""),
        backLabel,
      ),
      middle || el("span", { class: "spacer" }),
      coinChip(),
      soundToggle(),
    );

  const NAV = [
    ["map", "Island", "섬", ICONS.island],
    ["closet", "Closet", "옷장", ICONS.closet],
    ["shop", "Shop", "옷가게", ICONS.shop],
    ["test", "Test", "시험", ICONS.test],
  ];
  const nav = (current) =>
    el(
      "nav",
      { class: "nav", "aria-label": "Main" },
      NAV.map(([id, english, name, icon]) =>
        el(
          "a",
          { href: `#${id}`, "aria-current": id === current && "page" },
          drawing(icon, "nav-icon"),
          el("span", {}, english, " ", korean(name)),
        ),
      ),
    );

  const game = {
    quiz,
    wardrobe,
    show,
    goTo,
    focusView,
    refresh: () => route(),
    setKeys: (handler) => {
      onKey = handler;
    },
    drawPlayer,
    drawNeighbor,
    updateCoins,
    topBar,
    nav,
  };

  // ---------- The island ----------

  function timeOfDay(hour = new Date().getHours()) {
    if (hour >= 20 || hour < 6) return "night";
    if (hour >= 17) return "evening";
    return "day";
  }

  const percent = (value, whole) => `${((100 * value) / whole).toFixed(2)}%`;
  const at = (x, y) => ({
    left: percent(x, Island.WIDTH),
    top: percent(y, Island.HEIGHT),
  });

  const hearts = (place) => {
    const { finishedSteps } = quiz.getPlaceStats(place);
    return el("span", {
      class: "hearts",
      role: "img",
      "aria-label": `${finishedSteps} of ${STEPS.length} gifts earned`,
      svg: STEPS.map((_, i) => Art.heartMark(i < finishedSteps)).join(""),
    });
  };

  function showMap() {
    const nextPlace = quiz.getNextPlace();
    const lostCount = quiz.getLostWords().length;
    const here = Island.SPOTS[wardrobe.placeId] ? wardrobe.placeId : "dock";
    const [playerX, playerY] = Island.SPOTS[here].door;
    let isWalking = false;

    const player = el(
      "div",
      { class: "map-player", style: at(playerX, playerY) },
      drawing(drawPlayer(), "hopper"),
    );

    // The player walks along the paths, then the place opens.
    function walk(id, onArrive) {
      if (isWalking) return;
      const points = Island.route(here, id);
      wardrobe.placeId = id;
      wardrobe.save();
      const reach = points.map((point, i) =>
        i === 0
          ? 0
          : Math.hypot(
              point[0] - points[i - 1][0],
              point[1] - points[i - 1][1],
            ),
      );
      const total = reach.reduce((sum, length) => sum + length, 0);
      if (total === 0 || UI.prefersLessMotion() || !player.animate) {
        onArrive();
        return;
      }

      isWalking = true;
      player.classList.add("walking");
      let covered = 0;
      const steps = points.map((point, i) => {
        covered += reach[i];
        return { ...at(...point), offset: Math.min(1, covered / total) };
      });
      const [endX] = points[points.length - 1];
      scroller.scrollTo({
        left:
          (endX / Island.WIDTH) * map.offsetWidth - scroller.clientWidth / 2,
        behavior: "smooth",
      });
      player.animate(steps, {
        duration: Math.min(1600, Math.max(450, total * 1.8)),
        fill: "forwards",
      }).onfinish = () => {
        if (map.isConnected) onArrive();
      };
    }
    const walkTo = (id, hash) => (event) => {
      event.preventDefault();
      walk(id, () => goTo(hash));
    };

    // A sign above a building. The whole building can be tapped.
    const spot = (id, hash, ...sign) => {
      const { x, y, roof, reach } = Island.SPOTS[id];
      return el(
        "a",
        {
          class: "spot",
          href: hash,
          style: {
            ...at(x - reach / 2, y - roof),
            width: percent(reach, Island.WIDTH),
            height: percent(roof + 16, Island.HEIGHT),
          },
          onclick: walkTo(id, hash),
        },
        el("span", { class: "sign" }, ...sign),
      );
    };

    const places = quiz.places.flatMap((place) => {
      const [x, y] = Island.SPOTS[place.id].neighbor;
      const hash = `#place-${place.id}`;
      const isNext = place === nextPlace;
      return [
        el(
          "a",
          {
            class: `map-neighbor${isNext ? " is-next" : ""}`,
            href: hash,
            style: { ...at(x, y), "z-index": y },
            tabindex: "-1",
            "aria-hidden": "true",
            onclick: walkTo(place.id, hash),
          },
          drawing(drawNeighbor(place.neighbor), "hopper"),
        ),
        spot(
          place.id,
          hash,
          el("span", {}, place.english, " ", korean(place.korean)),
          hearts(place),
        ),
      ];
    });

    const BOTTLE_SPOTS = [
      [300, 800],
      [362, 828],
      [250, 772],
      [428, 838],
      [330, 838],
    ];
    const bottles =
      lostCount > 0 &&
      el(
        "button",
        {
          type: "button",
          class: "bottles",
          "aria-label": `${lostCount} ${lostCount === 1 ? "bottle" : "bottles"} on the beach`,
          onclick: () => lessons.startLostLesson(),
          style: {
            ...at(222, 736),
            width: percent(240, Island.WIDTH),
            height: percent(110, Island.HEIGHT),
          },
        },
        BOTTLE_SPOTS.slice(0, lostCount).map(([x, y]) =>
          drawing(Island.bottle(), "bottle-spot", {
            style: { left: percent(x - 222, 240), top: percent(y - 736, 110) },
          }),
        ),
      );

    const map = el(
      "div",
      { class: "map", svg: Island.map() },
      el("h1", { class: "island-name" }, korean("한글섬"), "Hangul Island"),
      ...places.filter((node) => node.classList.contains("map-neighbor")),
      player,
      el("div", { class: "map-light" }),
      ...places.filter((node) => node.classList.contains("spot")),
      spot("house", "#closet", el("span", {}, "My house ", korean("우리 집"))),
      spot("shop", "#shop", el("span", {}, "Shop ", korean("옷가게"))),
      bottles,
    );
    const scroller = el("div", { class: "map-scroll" }, map);

    function fitMap() {
      if (!scroller.isConnected) {
        window.removeEventListener("resize", fitMap);
        return;
      }
      const { clientWidth, clientHeight } = scroller;
      const fullWidth = clientHeight * (Island.WIDTH / Island.HEIGHT);
      // Wide windows show the whole island; tall ones scroll across it.
      const isWide = clientWidth > clientHeight * 1.25;
      map.style.width = `${Math.max(isWide ? Math.min(clientWidth, fullWidth) : fullWidth, 780)}px`;
    }

    const startOverDialog = el(
      "dialog",
      { "aria-labelledby": "start-over-title" },
      el("h2", { id: "start-over-title" }, "Start all over?"),
      el(
        "p",
        {},
        `This erases your character, ${wardrobe.owned.length} pieces of clothing and every word you've learned on this device. You can't undo it.`,
      ),
      el(
        "div",
        { class: "row" },
        button("Keep everything", () => startOverDialog.close()),
        button(
          "Erase it all",
          () => {
            quiz.reset();
            wardrobe.reset();
            goTo("#me");
          },
          "button quiet danger",
        ),
      ),
    );
    const menuDialog = el(
      "dialog",
      { "aria-labelledby": "menu-title" },
      el("h2", { id: "menu-title" }, "Menu"),
      el(
        "div",
        { class: "menu-list" },
        link("Change my name and look", "#me", "button quiet"),
        button(
          "Start all over",
          () => {
            menuDialog.close();
            startOverDialog.showModal();
          },
          "button quiet danger",
        ),
        button("Close", () => menuDialog.close()),
      ),
      el(
        "p",
        { class: "hint" },
        "Everything is saved on this device only.",
        el(
          "span",
          { class: "no-voice-note" },
          " Listen buttons show up on devices with a Korean voice.",
        ),
      ),
    );

    show(
      el(
        "div",
        { class: `island-screen time-${timeOfDay()}` },
        el(
          "header",
          { class: "hud" },
          el(
            "a",
            {
              class: "player-card",
              href: "#closet",
              "aria-label": "Open my closet",
            },
            drawing(drawPlayer({ box: "40 40 220 220" }), "player-face"),
            el("span", {}, el("b", {}, wardrobe.name || "Me"), coinChip()),
          ),
          el("span", { class: "spacer" }),
          soundToggle(),
          iconButton(ICONS.more, "Menu", () => menuDialog.showModal()),
        ),
        scroller,
        el(
          "div",
          { class: "map-note" },
          ...getMapNote(nextPlace, lostCount, walk),
        ),
        nav("map"),
      ),
      menuDialog,
      startOverDialog,
    );

    fitMap();
    window.addEventListener("resize", fitMap);
    scroller.scrollLeft =
      (playerX / Island.WIDTH) * map.offsetWidth - scroller.clientWidth / 2;
    scroller.scrollTop =
      (playerY / Island.HEIGHT) * map.offsetHeight - scroller.clientHeight / 2;
  }

  // The card at the bottom of the island: always one clear thing to do next.
  function getMapNote(nextPlace, lostCount, walk) {
    const { gifts } = wardrobe;
    const note = (text, action) => [el("p", {}, text), action];

    if (gifts.length) {
      return note(
        gifts.length === 1
          ? "You have a gift to open!"
          : `You have ${gifts.length} gifts to open!`,
        link(gifts.length === 1 ? "Open it" : "Open them", "#gift"),
      );
    }
    if (quiz.lesson && !quiz.isLessonFinished()) {
      const place = quiz.getPlace(quiz.lesson.placeId);
      const { name } = place ? place.neighbor : game.shopkeeper;
      return note(
        `You're in the middle of a lesson with ${name}.`,
        link("Keep going", "#lesson"),
      );
    }
    if (lostCount >= 5) {
      return note(
        `${lostCount} bottles washed up on the beach, with words inside.`,
        button("Pick them up", () => lessons.startLostLesson()),
      );
    }
    if (!nextPlace) {
      return note(
        "You've finished the whole island! Can you pass the practice test?",
        link("Take the test", "#test"),
      );
    }

    const { neighbor, id } = nextPlace;
    const visit = button(`Visit ${neighbor.name}`, () =>
      walk(id, () => goTo(`#place-${id}`)),
    );
    const { mastered, placesDone } = quiz.getOverallStats();
    const isNew =
      mastered === 0 && !quiz.getPlaceStats(nextPlace).finishedSteps;
    if (isNew && placesDone === 0) {
      const hello = wardrobe.name ? `Welcome, ${wardrobe.name}!` : "Welcome!";
      return note(
        `${hello} Learn words from your neighbors to earn new clothes.`,
        visit,
      );
    }
    const gift = Clothes.get(
      nextPlace.gifts[quiz.getPlaceStats(nextPlace).finishedSteps],
    );
    return [
      drawing(Clothes.icon(gift.id), "note-icon"),
      el("p", {}, `${neighbor.name}'s next gift for you: ${gift.english}!`),
      visit,
    ];
  }

  // ---------- Visiting a neighbor ----------

  // What a neighbor says, with a word about the player's outfit now and then.
  function getGreeting(place, { finishedSteps, isDone }) {
    const { neighbor } = place;
    const favorite = Object.values(wardrobe.outfit)
      .filter((id) => !STARTERS.includes(id))
      .map((id) => Clothes.get(id))
      .sort(() => Math.random() - 0.5)[0];
    const compliment =
      favorite && finishedSteps > 0
        ? `I love your ${favorite.english.toLowerCase()}! `
        : "";
    const talk = isDone
      ? "You know every word here now. Come back and practice with me any time!"
      : [
          neighbor.hello,
          "You can read all my words! Next, can you find them in Korean?",
          "One more step! Build each word from its letters, and my whole outfit is yours.",
        ][finishedSteps];
    return `${compliment}${talk} ${neighbor.sound}`;
  }

  function showPlace(place) {
    const { neighbor, words } = place;
    const stats = quiz.getPlaceStats(place);
    const { finishedSteps, isDone } = stats;
    const isMidLesson =
      quiz.lesson?.placeId === place.id && !quiz.isLessonFinished();
    wardrobe.placeId = place.id;
    wardrobe.save();

    const startLabel = isMidLesson
      ? "Keep going"
      : isDone
        ? "Practice again"
        : `Start “${UI.STEP_TEXT[STEPS[finishedSteps]].name}”`;

    const steps = place.gifts.map((id, i) => {
      const { name, how } = UI.STEP_TEXT[STEPS[i]];
      const isEarned = i < finishedSteps;
      const isNow = i === finishedSteps;
      let status = "Later";
      if (isEarned) status = "Yours!";
      else if (isNow) {
        status = stats.ready
          ? `${stats.ready} of ${stats.total} words`
          : "Next gift";
      }
      return el(
        "li",
        { class: isEarned ? "is-earned" : isNow ? "is-now" : "is-later" },
        drawing(Clothes.icon(id), "step-gift"),
        el(
          "span",
          {},
          el("b", {}, name),
          el("small", {}, how),
          el("small", { class: "step-prize" }, Clothes.get(id).english),
        ),
        el("em", {}, status),
      );
    });

    // The study list, with a way to hide one side and check yourself.
    const board = el("ul", { class: "word-board" });
    words.forEach((word) => {
      const level = quiz.getLevel(word.korean);
      const row = el(
        "li",
        { onclick: () => row.classList.toggle("peek") },
        el("span", { class: "side-korean", lang: "ko" }, word.korean),
        el(
          "span",
          { class: "side-english" },
          word.english,
          word.note && el("small", {}, ...withKorean(word.note)),
        ),
        el(
          "span",
          {
            class: "dots",
            role: "img",
            "aria-label": `${level} of ${MASTERED} steps done`,
          },
          STEPS.map((_, i) => el("i", { class: i < level && "on" })),
        ),
        UI.listenButton(word.korean),
      );
      board.append(row);
    });
    const coverHint = el(
      "p",
      { class: "hint", hidden: true },
      "Say it out loud, then tap a word to check.",
    );
    const coverPicker = picker(
      "Cover part of the list",
      [
        ["", "Show both"],
        ["cover-english", "Cover English"],
        ["cover-korean", "Cover Korean"],
      ],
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
        { class: "place", style: { "--place": place.color } },
        el(
          "div",
          { class: "scene" },
          drawing(Island.backdrop(place.id), "stage-back"),
          topBar({ back: "#map" }),
          drawing(drawNeighbor(neighbor), "scene-neighbor"),
          drawing(drawPlayer(), "scene-player"),
        ),
        el(
          "div",
          { class: "place-body" },
          el(
            "section",
            { class: "bubble talk", style: { "--tag": place.color } },
            el(
              "span",
              { class: "name-tag" },
              neighbor.name,
              " ",
              korean(neighbor.korean),
            ),
            el("p", {}, ...withKorean(getGreeting(place, stats))),
            el("p", { class: "fact" }, ...withKorean(neighbor.fact)),
          ),
          el(
            "div",
            { class: "place-columns" },
            el(
              "section",
              {},
              el(
                "h1",
                {},
                place.english,
                " ",
                korean(place.korean),
                hearts(place),
              ),
              el("p", { class: "theme" }, place.theme),
              el("ol", { class: "steps" }, steps),
              button(
                startLabel,
                () =>
                  isMidLesson ? goTo("#lesson") : lessons.startLesson(place.id),
                "button big",
              ),
            ),
            el(
              "section",
              {},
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
      ),
    );
  }

  // ---------- Moving between screens ----------

  const lessons = lessonScreens(game);
  const dressUp = dressUpScreens(game);
  const SCREENS = {
    map: showMap,
    lesson: lessons.showLesson,
    gift: lessons.showGift,
    test: lessons.showTest,
    me: dressUp.showCreator,
    closet: dressUp.showCloset,
    shop: dressUp.showShop,
    photo: dressUp.showPhoto,
  };

  function route() {
    UI.hush();
    const name = window.location.hash.slice(1);
    const place = name.startsWith("place-") && quiz.getPlace(name.slice(6));
    if (!wardrobe.look) dressUp.showCreator();
    else if (place) showPlace(place);
    else (SCREENS[name] || showMap)();
    window.scrollTo(0, 0);
    // Leave the focus alone if the new screen put it somewhere.
    if (!view.contains(document.activeElement)) focusView();
  }

  try {
    const response = await fetch("data/words.json");
    if (!response.ok) throw new Error(`words.json returned ${response.status}`);
    const data = await response.json();
    quiz.load(data);
    game.shopkeeper = data.shopkeeper;
    wardrobe.load();
  } catch (error) {
    console.error("Error loading words:", error);
    show(
      el(
        "p",
        { class: "loading" },
        window.location.protocol === "file:"
          ? "The words can't load when this page is opened straight from a folder. Run “python3 -m http.server” in the folder, then open http://localhost:8000."
          : "The words didn't load. Check your connection and refresh the page.",
      ),
    );
    return;
  }

  UI.updateVoice();
  window.speechSynthesis?.addEventListener?.("voiceschanged", UI.updateVoice);
  window.addEventListener("hashchange", route);
  route();
});
