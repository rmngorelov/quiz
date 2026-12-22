// ui.js
// Building blocks every screen uses: elements, buttons, sounds and speech.
const UI = (() => {
  // What each step of a lesson is called and asks for.
  const STEP_TEXT = {
    read: {
      name: "Read it",
      how: "Pick what the Korean means.",
      ask: "What does this mean?",
    },
    find: {
      name: "Find it",
      how: "Pick the right Korean word.",
      ask: "How do you say this in Korean?",
    },
    build: {
      name: "Build it",
      how: "Put the Korean letters together.",
      ask: "Can you build this in Korean?",
    },
  };

  // ---------- Elements ----------

  // Builds an element. Text children are always added as text, never as HTML.
  function el(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    Object.entries(props).forEach(([name, value]) => {
      if (value === undefined || value === null || value === false) return;
      if (name === "svg") {
        node.innerHTML = value; // only ever this game's own drawings
      } else if (name === "style") {
        Object.entries(value).forEach(([key, v]) =>
          node.style.setProperty(key, v),
        );
      } else if (name.startsWith("on")) {
        node.addEventListener(name.slice(2), value);
      } else {
        node.setAttribute(name, value === true ? "" : value);
      }
    });
    node.append(...children.flat().filter((child) => child || child === 0));
    return node;
  }

  const korean = (text, props = {}) =>
    el("span", { lang: "ko", ...props }, text);
  const drawing = (svg, className, props = {}) =>
    el("span", { class: className, svg, "aria-hidden": "true", ...props });
  const button = (label, onclick, className = "button", props = {}) =>
    el(
      "button",
      { type: "button", class: className, onclick, ...props },
      label,
    );
  const iconButton = (svg, label, onclick, className = "round", props = {}) =>
    el("button", {
      type: "button",
      class: className,
      svg,
      onclick,
      "aria-label": label,
      ...props,
    });
  const link = (label, href, className = "button", props = {}) =>
    el("a", { class: className, href, ...props }, label);

  // A row of choices where one is always on.
  function picker(label, options, selected, onPick, className = "picker") {
    const group = el("div", {
      class: className,
      role: "group",
      "aria-label": label,
    });
    options.forEach(([value, content, name]) => {
      const option = button(
        content,
        () => {
          [...group.children].forEach((other) =>
            other.setAttribute("aria-pressed", String(other === option)),
          );
          onPick(value);
        },
        "",
        { "aria-pressed": String(value === selected), "aria-label": name },
      );
      group.append(option);
    });
    return group;
  }

  // Korean words inside an English sentence get their own language tag, so
  // they are drawn and read aloud properly.
  const withKorean = (text) =>
    text
      .split(/([가-힣]+(?: [가-힣]+)*[!?]?)/)
      .filter(Boolean)
      .map((part) => (/[가-힣]/.test(part) ? korean(part) : part));

  function announce(text) {
    document.getElementById("announcer").textContent = text;
  }

  const prefersLessMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Plays a CSS animation again, even if it has just run.
  function replay(node, className) {
    node.classList.remove(className);
    void node.offsetWidth;
    node.classList.add(className);
  }

  // ---------- Speech ----------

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

  const hush = () => synth?.cancel();

  const listenButton = (text, className = "listen") =>
    iconButton(
      Art.ICONS.listen,
      `Listen to ${text}`,
      (event) => {
        event.stopPropagation();
        say(text);
      },
      className,
    );

  const itemName = (item) =>
    el(
      "h2",
      { class: "item-name" },
      el("span", {}, item.english, " ", korean(item.korean)),
      listenButton(item.korean),
    );

  // ---------- Sounds ----------

  let isSoundOn = () => true;
  const useSoundSetting = (check) => {
    isSoundOn = check;
  };

  function playAnswerSound(isCorrect) {
    if (!isSoundOn()) return;
    const sound = document.getElementById(
      isCorrect ? "correct-sound" : "incorrect-sound",
    );
    sound.currentTime = 0;
    sound.play().catch((error) => {
      console.error("Error playing sound:", error);
    });
  }

  // Little tunes: [pitch in hertz, start in seconds, length in seconds].
  const CHIMES = {
    pop: [
      [392, 0, 0.07],
      [587, 0.05, 0.12],
    ],
    coins: [
      [1047, 0, 0.08],
      [1319, 0.07, 0.08],
      [1568, 0.14, 0.22],
    ],
    gift: [
      [523, 0, 0.14],
      [659, 0.13, 0.14],
      [784, 0.26, 0.14],
      [1047, 0.39, 0.2],
      [988, 0.55, 0.12],
      [1175, 0.68, 0.5],
    ],
  };
  let audio = null;

  function chime(name) {
    if (!isSoundOn()) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      audio.resume();
      CHIMES[name].forEach(([pitch, start, length]) => {
        const from = audio.currentTime + start;
        const tone = audio.createOscillator();
        const volume = audio.createGain();
        tone.type = "triangle";
        tone.frequency.value = pitch;
        volume.gain.setValueAtTime(0.0001, from);
        volume.gain.exponentialRampToValueAtTime(0.14, from + 0.015);
        volume.gain.exponentialRampToValueAtTime(0.0001, from + length);
        tone.connect(volume).connect(audio.destination);
        tone.start(from);
        tone.stop(from + length + 0.02);
      });
    } catch (error) {
      console.error("Error playing a chime:", error);
    }
  }

  return {
    STEP_TEXT,
    el,
    korean,
    drawing,
    button,
    iconButton,
    link,
    picker,
    withKorean,
    announce,
    prefersLessMotion,
    replay,
    updateVoice,
    hush,
    listenButton,
    itemName,
    useSoundSetting,
    playAnswerSound,
    chime,
  };
})();
