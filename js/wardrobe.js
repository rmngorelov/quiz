// wardrobe.js
// The player: how they look, what they own and wear, and the coins they have.
// Nothing in here touches the page.

const COINS = { start: 100, word: 10, lostWord: 20, perfect: 50 };
const STARTERS = ["tee", "shorts", "skirt", "socks", "sneakers"];
const STARTER_OUTFIT = {
  top: "tee",
  bottom: "skirt",
  socks: "socks",
  shoes: "sneakers",
};
// Something always has to be worn here, so these can be swapped but not removed.
const NEEDED_SLOTS = ["top", "bottom", "dress"];

class Wardrobe {
  constructor(storage) {
    this.storage = storage;
    this.storageKey = "hangulIsland.wardrobe";
    this.start();
  }

  start() {
    this.name = "";
    this.look = null; // set once the player has made their character
    this.owned = [...STARTERS];
    this.colors = {}; // item id -> which of its colours is chosen
    this.outfit = { ...STARTER_OUTFIT }; // slot -> item id
    this.basics = { top: "tee", bottom: "skirt" }; // worn again after a dress
    this.gifts = []; // earned but not opened yet
    this.coins = COINS.start;
    this.placeId = null; // where the player stands on the map
  }

  // ---------- Loading and saving ----------

  load() {
    let saved = null;
    try {
      saved = JSON.parse(this.storage.getItem(this.storageKey));
    } catch (error) {
      console.error("Could not read the saved wardrobe:", error);
    }
    if (!saved) return;

    Object.assign(this, saved);
    if (this.look) this.look = Character.fixLook(this.look);
    // Clothes may have been taken out of the catalogue since the last visit.
    this.owned = this.owned.filter((id) => Clothes.get(id));
    this.gifts = this.gifts.filter((id) => Clothes.get(id));
    Object.entries(this.outfit).forEach(([slot, id]) => {
      if (!this.owns(id)) delete this.outfit[slot];
    });
    this.fillGaps();
  }

  save() {
    const { name, look, owned, colors, outfit, basics, gifts, coins, placeId } =
      this;
    try {
      this.storage.setItem(
        this.storageKey,
        JSON.stringify({
          name,
          look,
          owned,
          colors,
          outfit,
          basics,
          gifts,
          coins,
          placeId,
        }),
      );
    } catch (error) {
      console.error("Could not save the wardrobe:", error);
    }
  }

  reset() {
    this.start();
    this.save();
  }

  // ---------- Coins and gifts ----------

  earn(amount) {
    this.coins = Math.max(0, this.coins + amount);
    this.save();
  }

  owns(id) {
    return this.owned.includes(id);
  }

  // Wraps up any of these that the player doesn't have yet. Returns the new ones.
  collect(ids) {
    const fresh = ids.filter(
      (id) => Clothes.get(id) && !this.owns(id) && !this.gifts.includes(id),
    );
    this.gifts.push(...fresh);
    this.save();
    return fresh;
  }

  openGift() {
    const id = this.gifts.shift();
    this.owned.push(id);
    this.save();
    return id;
  }

  canAfford(id) {
    return this.coins >= Clothes.get(id).price;
  }

  buy(id) {
    if (this.owns(id) || !this.canAfford(id)) return false;
    this.coins -= Clothes.get(id).price;
    this.owned.push(id);
    this.save();
    return true;
  }

  // ---------- Getting dressed ----------

  isWearing(id) {
    return this.outfit[Clothes.get(id).slot] === id;
  }

  // The outfit after putting something on, without changing what is worn. The
  // shop uses this for trying things on.
  outfitWith(id) {
    const { slot } = Clothes.get(id);
    const outfit = { ...this.outfit, [slot]: id };
    if (slot === "dress") {
      delete outfit.top;
      delete outfit.bottom;
    } else if (slot === "top" || slot === "bottom") {
      delete outfit.dress;
      outfit.top = outfit.top || this.basics.top;
      outfit.bottom = outfit.bottom || this.basics.bottom;
    }
    return outfit;
  }

  wear(id) {
    this.outfit = this.outfitWith(id);
    const { top, bottom } = this.outfit;
    if (top && bottom) this.basics = { top, bottom };
    this.save();
  }

  canTakeOff(id) {
    return !NEEDED_SLOTS.includes(Clothes.get(id).slot);
  }

  takeOff(id) {
    if (!this.canTakeOff(id)) return;
    delete this.outfit[Clothes.get(id).slot];
    this.save();
  }

  // Makes sure there is always a dress or a top and bottom.
  fillGaps() {
    ["top", "bottom"].forEach((slot) => {
      if (!this.owns(this.basics[slot])) {
        this.basics[slot] = STARTER_OUTFIT[slot];
      }
      if (!this.outfit.dress && !this.outfit[slot]) {
        this.outfit[slot] = this.basics[slot];
      }
    });
  }

  setColor(id, color) {
    this.colors[id] = color;
    this.save();
  }

  // The form character.js wants: slot -> { id, color }.
  dressed(outfit = this.outfit) {
    return Object.fromEntries(
      Object.entries(outfit).map(([slot, id]) => [
        slot,
        { id, color: this.colors[id] || 0 },
      ]),
    );
  }

  // A surprise outfit from everything the player owns.
  mixUp() {
    const pick = (list) => list[Math.floor(Math.random() * list.length)];
    const inSlot = (slot) =>
      this.owned.filter((id) => Clothes.get(id).slot === slot);
    const outfit = {};
    const dresses = inSlot("dress");
    if (dresses.length && Math.random() < 0.5) {
      outfit.dress = pick(dresses);
    } else {
      outfit.top = pick(inSlot("top"));
      outfit.bottom = pick(inSlot("bottom"));
      this.basics = { top: outfit.top, bottom: outfit.bottom };
    }
    Object.keys(Clothes.SLOTS)
      .filter((slot) => !NEEDED_SLOTS.includes(slot))
      .forEach((slot) => {
        const choices = inSlot(slot);
        const chance = slot === "shoes" ? 1 : 0.65;
        if (choices.length && Math.random() < chance)
          outfit[slot] = pick(choices);
      });
    Object.values(outfit).forEach((id) => {
      this.colors[id] = Math.floor(
        Math.random() * Clothes.get(id).colors.length,
      );
    });
    this.outfit = outfit;
    this.save();
  }
}

if (typeof module !== "undefined") {
  module.exports = { Wardrobe, COINS, STARTERS };
}
