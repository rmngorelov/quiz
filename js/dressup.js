// dressup.js
// Making a character, the closet, the tailor shop and the photo spot.
function dressUpScreens(game) {
  const { quiz, wardrobe } = game;
  const { el, korean, drawing, button, link, picker } = UI;
  const { ICONS } = Art;

  // Which rack was open last, so coming back lands in the same spot.
  let openSlot = "dress";

  // A room on one side, choices on the other.
  function studio({ backdrop, stage, panel, className = "" }) {
    return el(
      "div",
      { class: `studio ${className}` },
      el(
        "div",
        { class: "studio-stage" },
        drawing(backdrop, "stage-back"),
        ...stage,
      ),
      el("div", { class: "studio-panel" }, ...panel),
    );
  }

  const swatches = (label, colors, selected, onPick) =>
    picker(
      label,
      colors.map((color, i) => {
        const [first, second = first] = [color].flat();
        const swatch = el("i", {
          style: {
            background: `linear-gradient(135deg, ${first} 50%, ${second} 50%)`,
          },
        });
        return [i, swatch, `Colour ${i + 1}`];
      }),
      selected,
      onPick,
      "swatches",
    );

  // ---------- Making a character ----------

  const HAIR_BOX = "14 34 274 262";

  function showCreator() {
    const isFirst = !wardrobe.look;
    let look = { ...(wardrobe.look || Character.DEFAULT_LOOK) };
    let tab = "hair";

    const figure = el("span", { class: "stage-figure", "aria-hidden": "true" });
    const options = el("div");

    function drawFigure() {
      figure.innerHTML = Character.draw({ look, outfit: wardrobe.dressed() });
    }

    function change(part, value) {
      look = { ...look, [part]: value };
      drawFigure();
      UI.replay(figure, "pop-in");
      UI.chime("pop");
      drawOptions();
    }

    const tiles = (part, choices, box) =>
      el(
        "div",
        { class: "look-tiles" },
        Object.entries(choices).map(([id, { name }]) =>
          el(
            "button",
            {
              type: "button",
              class: "look-tile",
              "aria-pressed": String(look[part] === id),
              onclick: () => change(part, id),
            },
            drawing(
              Character.draw({
                look: { ...look, [part]: id },
                outfit: { top: { id: "tee" } },
                box,
              }),
              "look-face",
            ),
            el("span", {}, name),
          ),
        ),
      );
    const colors = (part, list) =>
      swatches(`Pick a colour`, list, list.indexOf(look[part]), (i) =>
        change(part, list[i]),
      );

    const tabs = {
      hair: [
        "Hair",
        "머리",
        () => [
          colors("hairColor", Character.HAIR_COLORS),
          tiles("hair", Character.HAIR, HAIR_BOX),
        ],
      ],
      skin: ["Skin", "피부", () => [colors("skin", Character.SKINS)]],
      eyes: [
        "Eyes",
        "눈",
        () => [
          colors("eyeColor", Character.EYE_COLORS),
          tiles("eyes", Character.EYES, Character.HEAD_BOX),
        ],
      ],
      mouth: [
        "Mouth",
        "입",
        () => [tiles("mouth", Character.MOUTHS, Character.HEAD_BOX)],
      ],
      cheeks: [
        "Cheeks",
        "볼",
        () => [tiles("cheeks", Character.CHEEKS, Character.HEAD_BOX)],
      ],
    };

    function drawOptions() {
      const scroll = window.scrollY;
      options.replaceChildren(...tabs[tab][2]());
      window.scrollTo(0, scroll);
    }

    const nameInput = el("input", {
      id: "player-name",
      type: "text",
      maxlength: "12",
      autocomplete: "off",
      spellcheck: "false",
      placeholder: "Your name",
      value: wardrobe.name,
    });

    function finish() {
      wardrobe.name = nameInput.value.trim();
      wardrobe.look = look;
      wardrobe.save();
      if (isFirst) wardrobe.collect(quiz.getEarnedGifts());
      game.goTo(
        wardrobe.gifts.length && isFirst
          ? "#gift"
          : isFirst
            ? "#map"
            : "#closet",
      );
    }

    drawFigure();
    drawOptions();
    game.show(
      studio({
        backdrop: Island.room(),
        className: "creator",
        stage: [
          figure,
          el(
            "div",
            { class: "stage-buttons" },
            UI.iconButton(ICONS.mix, "Surprise me with a new look", () => {
              look = Character.randomLook();
              drawFigure();
              UI.replay(figure, "pop-in");
              UI.chime("pop");
              drawOptions();
            }),
          ),
        ],
        panel: [
          el(
            "h1",
            {},
            isFirst ? "Welcome to Hangul Island!" : "Change your look",
          ),
          isFirst &&
            el(
              "p",
              {},
              "First, make your character. You can change it any time.",
            ),
          el(
            "div",
            { class: "name-row" },
            el("label", { for: "player-name" }, "Name"),
            nameInput,
          ),
          picker(
            "What to change",
            Object.entries(tabs).map(([id, [english, name]]) => [
              id,
              el("span", {}, english, korean(name)),
            ]),
            tab,
            (id) => {
              tab = id;
              drawOptions();
            },
            "tabs",
          ),
          options,
          el(
            "div",
            { class: "done-bar" },
            button(
              isFirst ? "Go to the island" : "All done",
              finish,
              "button big",
            ),
          ),
        ],
      }),
    );
  }

  // ---------- Closet and shop ----------

  const RACK_ICONS = {
    head: "straw-hat",
    face: "round-glasses",
    top: "tee",
    bottom: "skirt",
    dress: "strawberry-dress",
    socks: "striped-socks",
    shoes: "mary-janes",
    back: "backpack",
    neck: "scarf",
    hand: "umbrella",
  };

  // Where a piece of clothing comes from, and where to go for it.
  function getSource(item) {
    if (item.price) {
      return {
        text: `In the tailor shop for ${item.price} coins.`,
        href: "#shop",
        action: "Go to the shop",
      };
    }
    const place = quiz.places.find(({ gifts }) => gifts.includes(item.id));
    if (place) {
      const step = STEPS[place.gifts.indexOf(item.id)];
      return {
        text: `A gift from ${place.neighbor.name} when you finish “${UI.STEP_TEXT[step].name}” at the ${place.english}.`,
        href: `#place-${place.id}`,
        action: `Visit ${place.neighbor.name}`,
      };
    }
    const prize = quiz.prizes.test.find(({ gift }) => gift === item.id);
    if (prize) {
      return {
        text: `A prize for getting ${prize.percent}% or more on a practice test of ${prize.words} words or more.`,
        href: "#test",
        action: "Take a test",
      };
    }
    return {
      text: "A present from everyone when you finish the whole island.",
      href: "#map",
      action: "Go to the island",
    };
  }

  // The racks of clothes that the closet and shop share. `onPick` gets the item
  // that was tapped, and `describe` fills the card above the rack.
  function racks({ items, mark, onPick, describe, hint }) {
    const grid = el("div", { class: "rack" });
    const card = el("div", { class: "item-card" });
    let selected = null;

    function drawCard() {
      const slot = Clothes.SLOTS[openSlot];
      const content = selected
        ? describe(selected)
        : [UI.itemName(slot), el("p", { class: "hint" }, hint)];
      card.replaceChildren(...content.flat().filter(Boolean));
    }

    function drawRack() {
      grid.replaceChildren(
        ...items(openSlot).map((item) => {
          const { state, badge } = mark(item);
          return el(
            "button",
            {
              type: "button",
              class: `rack-item ${state}`,
              "aria-pressed": String(state.includes("is-worn")),
              "aria-label": `${item.english}${badge ? `, ${badge.label}` : ""}`,
              onclick: () => {
                selected = item;
                onPick(item);
                refresh();
              },
            },
            drawing(
              Clothes.icon(item.id, wardrobe.colors[item.id]),
              "rack-icon",
            ),
            badge &&
              el(
                "span",
                {
                  class: `badge${badge.content.length === 1 ? " is-mark" : ""}`,
                  "aria-hidden": "true",
                },
                ...badge.content,
              ),
          );
        }),
      );
    }

    function refresh() {
      drawRack();
      drawCard();
    }

    const tabs = picker(
      "Kinds of clothes",
      Object.entries(Clothes.SLOTS).map(([slot, { english, korean: name }]) => [
        slot,
        el(
          "span",
          {},
          drawing(Clothes.icon(RACK_ICONS[slot]), "tab-icon"),
          korean(name),
        ),
        `${english}, ${name}`,
      ]),
      openSlot,
      (slot) => {
        openSlot = slot;
        selected = null;
        refresh();
      },
      "tabs rack-tabs",
    );
    refresh();
    return { tabs, card, grid, refresh };
  }

  // The row of tabs scrolls on phones, so bring the open one into view.
  function showOpenTab(tabs) {
    const open = tabs.querySelector('[aria-pressed="true"]');
    tabs.scrollLeft =
      open.offsetLeft -
      tabs.offsetLeft -
      (tabs.clientWidth - open.offsetWidth) / 2;
  }

  function showCloset() {
    const figure = el("span", { class: "stage-figure", "aria-hidden": "true" });
    const drawFigure = () => {
      figure.innerHTML = game.drawPlayer();
      UI.replay(figure, "pop-in");
    };

    const { tabs, card, grid, refresh } = racks({
      // Owned clothes first, so the rack never opens on a wall of locks.
      items: (slot) => {
        const inSlot = Clothes.all().filter((item) => item.slot === slot);
        return [
          ...inSlot.filter((item) => wardrobe.owns(item.id)),
          ...inSlot.filter((item) => !wardrobe.owns(item.id)),
        ];
      },
      mark: (item) => {
        if (!wardrobe.owns(item.id)) {
          return {
            state: "is-locked",
            badge: {
              label: "not yours yet",
              content: [drawing(ICONS.lock, "")],
            },
          };
        }
        return wardrobe.isWearing(item.id)
          ? {
              state: "is-worn",
              badge: {
                label: "wearing it",
                content: [drawing(ICONS.right, "")],
              },
            }
          : { state: "" };
      },
      onPick: (item) => {
        if (!wardrobe.owns(item.id)) return;
        if (wardrobe.isWearing(item.id)) wardrobe.takeOff(item.id);
        else wardrobe.wear(item.id);
        UI.chime("pop");
        drawFigure();
      },
      hint: "Tap to wear it. Tap again to take it off.",
      describe: (item) => {
        if (!wardrobe.owns(item.id)) {
          const source = getSource(item);
          return [
            UI.itemName(item),
            el("p", {}, source.text),
            link(source.action, source.href, "button small"),
          ];
        }
        return [
          UI.itemName(item),
          item.colors.length > 1 &&
            swatches(
              `Colours for the ${item.english.toLowerCase()}`,
              item.colors,
              wardrobe.colors[item.id] || 0,
              (color) => {
                wardrobe.setColor(item.id, color);
                if (!wardrobe.isWearing(item.id)) wardrobe.wear(item.id);
                UI.chime("pop");
                drawFigure();
                refresh();
              },
            ),
        ];
      },
    });

    drawFigure();
    const ownedCount = wardrobe.owned.length;
    game.show(
      game.topBar({ back: "#map" }),
      studio({
        backdrop: Island.room(),
        stage: [
          figure,
          el(
            "div",
            { class: "stage-buttons" },
            UI.iconButton(ICONS.mix, "Surprise me with an outfit", () => {
              wardrobe.mixUp();
              UI.chime("pop");
              drawFigure();
              refresh();
            }),
            link(drawing(ICONS.face, ""), "#me", "round", {
              "aria-label": "Change my name and look",
            }),
            link(drawing(ICONS.camera, ""), "#photo", "round", {
              "aria-label": "Take a photo",
            }),
          ),
        ],
        panel: [
          el(
            "div",
            { class: "panel-head" },
            el("h1", {}, "My closet ", korean("옷장")),
            el(
              "p",
              {},
              el("b", {}, ownedCount),
              ` of ${Clothes.all().length} pieces`,
            ),
          ),
          tabs,
          card,
          grid,
        ],
      }),
      game.nav("closet"),
    );
    showOpenTab(tabs);
  }

  function showShop() {
    const keeper = game.shopkeeper;
    const figure = el("span", { class: "stage-figure", "aria-hidden": "true" });
    let trying = null;

    const drawFigure = () => {
      const outfit = trying ? wardrobe.outfitWith(trying.id) : wardrobe.outfit;
      figure.innerHTML = game.drawPlayer({ outfit: wardrobe.dressed(outfit) });
      UI.replay(figure, "pop-in");
    };
    const speech = el("p", {});
    const speak = (text) => speech.replaceChildren(...UI.withKorean(text));

    const { tabs, card, grid, refresh } = racks({
      items: (slot) =>
        Clothes.all().filter((item) => item.price && item.slot === slot),
      mark: (item) => {
        const isTrying = trying === item;
        return wardrobe.owns(item.id)
          ? {
              state: `is-owned${isTrying ? " is-worn" : ""}`,
              badge: { label: "yours", content: [drawing(ICONS.right, "")] },
            }
          : {
              state: isTrying ? "is-worn" : "",
              badge: {
                label: `${item.price} coins`,
                content: [drawing(Art.coin, "coin-spot"), String(item.price)],
              },
            };
      },
      onPick: (item) => {
        trying = trying === item ? null : item;
        UI.chime("pop");
        drawFigure();
      },
      hint: "Tap to try it on. Pay only if you keep it.",
      describe: (item) => {
        const missing = item.price - wardrobe.coins;
        const buy = button(
          el(
            "span",
            {},
            "Buy ",
            String(item.price),
            drawing(Art.coin, "coin-spot"),
          ),
          () => {
            if (!wardrobe.buy(item.id)) return;
            wardrobe.wear(item.id);
            UI.chime("coins");
            speak(`It suits you! Thank you, ${keeper.sound}`);
            game.updateCoins();
            drawFigure();
            refresh();
          },
          "button small",
        );
        return [
          UI.itemName(item),
          item.colors.length > 1 &&
            swatches(
              `Colours for the ${item.english.toLowerCase()}`,
              item.colors,
              wardrobe.colors[item.id] || 0,
              (color) => {
                wardrobe.setColor(item.id, color);
                trying = item;
                UI.chime("pop");
                drawFigure();
                refresh();
              },
            ),
          wardrobe.owns(item.id)
            ? el("p", {}, "Yours! Find it in your closet.")
            : missing > 0
              ? el(
                  "p",
                  {},
                  `Earn ${missing} more coins to buy it for ${item.price}.`,
                )
              : buy,
        ];
      },
    });

    speak(`${keeper.hello} ${keeper.sound}`);
    drawFigure();
    game.show(
      game.topBar({ back: "#map" }),
      studio({
        backdrop: Island.shopInside(),
        className: "shop",
        stage: [
          el(
            "div",
            { class: "bubble shop-bubble", style: { "--tag": "#93d0f7" } },
            el(
              "span",
              { class: "name-tag" },
              keeper.name,
              " ",
              korean(keeper.korean),
            ),
            speech,
          ),
          drawing(game.drawNeighbor(keeper), "stage-keeper"),
          figure,
        ],
        panel: [
          el(
            "div",
            { class: "panel-head" },
            el("h1", {}, "Tailor shop ", korean("옷가게")),
          ),
          tabs,
          card,
          grid,
        ],
      }),
      game.nav("shop"),
    );
    showOpenTab(tabs);
  }

  // ---------- Photo spot ----------

  const POSES = {
    stand: { name: "Hello", options: {} },
    cheer: { name: "Yay!", options: { pose: "cheer", mood: "joy" } },
    shy: { name: "Shy", options: { pose: "shy" } },
    wow: { name: "Wow", options: { pose: "cheer", mood: "oops" } },
  };

  function showPhoto() {
    const scenes = {
      room: Island.room(),
      ...Object.fromEntries(
        Object.keys(Island.SCENES).map((name) => [name, Island.backdrop(name)]),
      ),
    };
    let scene = "village";
    let pose = "cheer";
    const frame = el("div", { class: "photo-frame" });
    const status = el("p", { class: "hint", "aria-live": "polite" });

    // One complete picture, so what is saved is exactly what is on the screen.
    const compose = () => {
      const place = (drawingText, x, y, width, height) =>
        drawingText.replace(
          "<svg ",
          `<svg x="${x}" y="${y}" width="${width}" height="${height}" `,
        );
      const back = scenes[scene].replace(
        /viewBox="[^"]*"/,
        `viewBox="${scene === "room" ? 180 : 300} 0 440 440"`,
      );
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="1200" height="1200">${place(back, 0, 0, 800, 800)}${place(game.drawPlayer(POSES[pose].options), scene === "room" ? 160 : 60, 118, 480, 640)}</svg>`;
    };
    const drawPhoto = () => {
      frame.innerHTML = compose();
      status.textContent = "";
    };

    function save() {
      const image = new Image();
      const source = URL.createObjectURL(
        new Blob([compose()], { type: "image/svg+xml" }),
      );
      image.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 1200;
        canvas.getContext("2d").drawImage(image, 0, 0, 1200, 1200);
        URL.revokeObjectURL(source);
        canvas.toBlob((blob) => {
          const file = URL.createObjectURL(blob);
          el("a", { href: file, download: "hangul-island.png" }).click();
          setTimeout(() => URL.revokeObjectURL(file), 10000);
          status.textContent = "Saved! Look in your downloads or photos.";
        }, "image/png");
      };
      image.onerror = () => {
        status.textContent =
          "That didn't work. You can take a screenshot instead.";
      };
      image.src = source;
    }

    drawPhoto();
    game.show(
      game.topBar({ back: "#closet", backLabel: "Closet" }),
      el(
        "div",
        { class: "photo-page" },
        frame,
        el(
          "div",
          { class: "photo-panel" },
          el("h1", {}, "Photo spot ", korean("사진")),
          el("h2", {}, "Pose"),
          picker(
            "Pose",
            Object.entries(POSES).map(([id, { name }]) => [id, name]),
            pose,
            (id) => {
              pose = id;
              drawPhoto();
            },
          ),
          el("h2", {}, "Background"),
          picker(
            "Background",
            Object.keys(scenes).map((id) => [
              id,
              drawing(scenes[id], "scene-thumb"),
              id === "room" ? "My room" : quiz.getPlace(id)?.english || id,
            ]),
            scene,
            (id) => {
              scene = id;
              drawPhoto();
            },
            "scene-picker",
          ),
          button("Save the picture", save, "button big"),
          status,
        ),
      ),
    );
  }

  return { showCreator, showCloset, showShop, showPhoto };
}
