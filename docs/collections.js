(() => {
  // materials/herbarium/src/demo-early.js
  var click = (selector, index = 0) => ({ tap }) => tap(selector, index);
  var steps = (selector, indices) => indices.map((i) => click(selector, i));
  var levels = (field, values) => values.map((v) => ({ set }) => set({ [field]: v }));
  var stages = (selector) => steps(selector, [2, 0, 1]);
  var pages = (selector) => steps(selector, [2, 3, 4, 3, 2, 1, 0, 1]);
  var rating = (field) => levels(field, [4, 5, 2, 2.5, 3.5]);
  var action = click(".aca-touch");
  var alternate = (selector) => [true, false].map((target) => ({ value, tap }) => {
    const active = typeof value === "boolean" ? value : value.open ?? value.stamp;
    if (active !== target) tap(selector);
  });
  var send = ({ value, tap, input }) => {
    if (!value.text) input("input", "\u7B49\u4E00\u9635\u82B1\u4FE1");
    tap(".aca-touch");
  };
  var bells = ["110", "111", "011", "001", "101", "100"].map(
    (pattern) => ({ tap, value }) => (value.checks || value.picked).forEach((on, i) => {
      if (on !== (pattern[i] === "1")) tap('[role="checkbox"]', i);
    })
  );
  var month = (selector) => [
    click(selector, 15),
    click(selector, 25),
    click('[aria-label="\u4E0B\u4E2A\u6708"]'),
    click(selector, 4),
    click('[aria-label="\u4E0A\u4E2A\u6708"]'),
    click(selector, 8)
  ];
  var popover = (select) => (ctx) => {
    if (ctx.root.querySelector('.aca-touch[aria-expanded="true"]')) select(ctx);
    else action(ctx);
  };
  var early = {
    "01": [click(".bloom")],
    "02": [click(".send"), ({ key }) => key(".send", " "), ({ set, tap }) => {
      set({ failNext: true });
      tap(".send");
    }, click(".send")],
    "03": [click(".bloom")],
    "04": stages('[role="radio"]'),
    "04a": stages(".g-option"),
    "05": alternate(".tunnel"),
    "05a": alternate(".g-action"),
    "05b": alternate(".g-action"),
    "06": [76, 100, 56, 12, 43].map((n) => ({ set }) => set(n)),
    "07": stages('[role="radio"]'),
    "07a": stages(".g-option"),
    "08": pages(".number"),
    "08a": pages(".g-option"),
    "09": alternate(".g-fold-head"),
    "09b": alternate(".g-fold-head"),
    "09c": alternate(".g-fold-head"),
    // Let the copy confirmation expire before replaying. In demo mode the
    // component performs the local animation without touching the clipboard.
    "10": [({ root, tap }) => {
      if (root.querySelector('[role="status"]').textContent === "\u590D\u5236") tap(".aca-touch");
    }],
    "11": [
      send,
      ({ input }) => input("input", "\u767D\u6885\u5F00\u4E86"),
      send,
      ({ input }) => input("input", "\u7B49\u4E00\u9635\u82B1\u4FE1")
    ],
    "12": [action],
    "13": [action],
    "14": alternate(".aca-touch"),
    "14a": alternate(".g-action"),
    "14b": alternate(".g-action"),
    "14c": alternate(".g-action"),
    "15": [({ key }) => key(".aca-touch", "Enter"), ({ root }) => root.querySelector(".aca-touch").dispatchEvent(new KeyboardEvent("keyup", { key: "Enter", bubbles: true }))],
    "16": [popover(click(".aca-seeds button:last-child"))],
    // Local save, never a clipboard target.
    "17": bells,
    "17a": bells,
    "18": stages('[role="radio"]'),
    "18a": stages(".g-option"),
    "19": levels("val", [65, 93, 52, 16, 36]),
    "20": [click(".aca-sound"), click(".aca-sound"), ...levels("vol", [[90], [24], [58]])],
    "21": rating("val"),
    "21a": rating("rating"),
    "22": [click(".aca-corolla")],
    "23": [[71, 78], [90, 36], [50, 15], [12, 40], [32, 59]].map(([x, y]) => ({ set }) => set({ x, y })),
    "24": levels("range", [[46, 78], [46, 49], [18, 49], [18, 90], [24, 78]]),
    "25": [popover(({ tap, value }) => tap('[role="option"]', [2, 0, 3, 1][value.sort]))],
    "26": [click(".b-letter")],
    "27": steps(".b-rotate button", [1, 1, 0, 0, 0, 1]),
    "27a": [45, 90, 45, 0, -45, 0].map((angle, i) => ({ set }) => set({ angle, open: i !== 2 && i !== 3 })),
    "28": [({ set, value, tap }) => {
      if (value.marks.length) tap(".b-frost .b-link");
      else set({ marks: [[0.28, 0.55, 0.61, 0.3]] });
    }],
    "29": [click(".b-paper")],
    "30": [({ value, tap }) => {
      if (!value.open || value.doc === 1) tap(".b-row");
      else tap(".b-folio button", value.doc + 1);
    }],
    "31": [...steps(".b-inbox > button", [0, 1, 2]), click(".b-inbox .b-link")],
    "32": month(".b-month-days button"),
    "32a": month(".g-days button"),
    "33": steps(".b-network button", [1, 2, 3, 0]),
    "34": steps(".b-nest", [0, 1, 1])
  };

  // materials/herbarium/src/demo-mid.js
  var hit = (selector, index = 0) => ({ tap }) => tap(selector, index);
  var hits = (selector, ...indices) => indices.map((i) => hit(selector, i));
  var write = (selector, text, index = 0) => ({ input }) => input(selector, text, index);
  var press = (selector, name) => ({ key }) => key(selector, name);
  var patch = (fields) => ({ set }) => set(fields);
  var whenIdle = (selector) => ({ tap, value }) => {
    if (!value.busy) tap(selector);
  };
  var clearSearch = ({ input, key }) => {
    input("input", "");
    key("input", "Escape");
  };
  var hint = ({ root }) => {
    root.querySelector(".es-tip-button").dispatchEvent(new FocusEvent("focus"));
  };
  var chooseFlower = (i, flower) => ({ root, tap, set }) => {
    if (root.querySelectorAll(".sl-open .sl-option")[i]) tap(".sl-option", i);
    else set({ flower });
  };
  var showWind = (open) => ({ root, tap }) => {
    if (root.querySelector(".g-wind>button").getAttribute("aria-expanded") !== String(open)) tap(".g-wind>button");
  };
  var wind = (angle, speed) => [showWind(true), write(".g-popup input", angle), write(".g-popup input", speed, 1), showWind(false)];
  var clover = (all2, leaves) => [hit(all2), hit(leaves, 1), hit(all2), hit(all2)];
  var accordion = (selector) => hits(selector, 2, 0, 1, 1);
  var rename = (title) => [hit(".sl-title"), write(".sl-area input", title), hit('[aria-label="\u4FDD\u5B58\u540D\u79F0"]')];
  var mid = {
    "35": [write("input", "\u6668\u9732"), write("input", "\u6668\u9732\u8FD8\u6302\u5728\u53F6\u5C16\u3002"), hit(".cc-row button")],
    "36": [({ set, tap }) => {
      set({ text: "" });
      tap(".cc-quote");
    }, write("input", "\u597D\uFF0C\u5E26\u4E0A\u753B\u518C\u3002"), hit(".cc-quote")],
    "37": [whenIdle(".cc-side")],
    // The original transfer reads a local Blob. Pause it, finish, then replay.
    "38": [hit(".cc-shoot"), hit(".cc-shoot"), hit(".cc-shoot"), whenIdle(".cc-shoot")],
    "39": [hit(".cc-side")],
    "40": [hit(".cc-nodes [aria-current]")],
    "41": [
      hit(".cc-tasks button"),
      hit(".cc-flow"),
      hit(".cc-tasks button", 1),
      hit(".cc-flow"),
      patch({ pair: [false, false], log: [[], []] })
    ],
    "42": [hit(".cc-scroll button", 2), press(".cc-seek", "End"), hit(".cc-row button", 1), ({ key, tap }) => {
      key(".cc-seek", "Home");
      tap(".cc-row button");
    }],
    "42a": [press("[role=scrollbar]", "PageDown"), press("[role=scrollbar]", "End"), press("[role=scrollbar]", "PageUp"), press("[role=scrollbar]", "Home")],
    "43": [write("input", "\u767D"), hit(".cc-scroll button"), clearSearch],
    "43a": [write("input", "\u767D"), hit("[role=option]"), clearSearch],
    "43b": [write("input", "\u767D"), hit("[role=option]"), clearSearch],
    "44": [write("textarea", "\u5ECA\u4E0B\u6709\u6842\u9999\u3002"), hit(".cc-row button")],
    "45": [whenIdle(".cc-shoot")],
    "46": [whenIdle(".cc-side")],
    "47": [hit('[aria-label="\u4E0B\u4E00\u666F"]')],
    "47a": [hit('[aria-label="\u4E0B\u4E00\u5E45"]')],
    "48": hits("[role=tab]", 1, 2, 0),
    "49": [hit(".b-reveal button", 1), hit(".b-summary"), hit(".b-summary"), hit(".b-reveal button", 2), hit(".b-reveal button", 0)],
    "50": [({ set, value }) => set(!value)],
    "51": [hit(".b-mist"), hit(".b-menu button", 1), hit(".b-mist"), hit(".b-menu button", 2), hit(".b-mist"), hit(".b-menu button")],
    "51a": [hit(".h-mtrigger"), hit(".h-mgrip"), ...hits(".h-mdays button", 1, 2, 0), hit(".h-mclose")],
    "52": [hit(".b-rain")],
    // Keep the page and log counts bounded across a long-running preview.
    "53": [hit(".cc-create"), write("textarea", "\u84B2\u516C\u82F1"), write("textarea", "\u84B2\u516C\u82F1\n\u98DE\u8FC7\u4E86\u5C0F\u6865\u3002"), hit('[aria-label="\u524D\u4E00\u9875"]'), patch({ pages: [""], page: 0 })],
    "54": [hit(".cc-flow"), ...hits(".cc-ticks button", 1, 0)],
    "55": [hit(".cc-side"), () => {
    }, hit(".cc-side")],
    "56": [...hits(".cc-ticks button", 2, 3), hit(".cc-row button"), ...hits(".cc-ticks button", 0, 1), hit(".cc-row button")],
    "57": hits(".cc-row button", 1, 1, 0, 0),
    "57a": hits(".g-row button", 1, 1, 0, 0),
    "58": hits(".dc-radio input", 2, 0, 1),
    "58a": hits(".g-option", 2, 0, 1),
    "59": clover(".dc-master input", ".dc-check label:not(.dc-master) input"),
    "59a": clover(".g-all", ".g-clover button:not(.g-all)"),
    "60": accordion(".dc-faq button"),
    "60a": accordion(".g-accord button"),
    "61": [hit(".dc-magnolia button")],
    "61a": [hit(".g-letter")],
    "62": hits(".dc-ginkgo input", 1, 0),
    "62a": hits(".g-option", 1, 0),
    "63": [hit(".dc-camellia button")],
    "63a": [hit(".g-letter")],
    "64": hits(".ef-pick", 5, 8, 3, 0, 2),
    "65": [write(".ef-draft input", "\u6625\u96E8"), hit(".ef-add"), hit('[aria-label="\u79FB\u9664\u6625\u96E8"]')],
    "66": [...Array.from("0316", (digit, i) => write(".ef-digit", digit, i)), hit(".ef-clear")],
    "67": [patch({ ratio: 67 }), patch({ ratio: 34 }), press(".es-stalk", "Enter")],
    "68": [hint, hit(".es-tip-button")],
    "69": [hit(".es-remove"), hit(".es-confirm"), hit(".es-undo")],
    "70": [hit(".sl-sample"), chooseFlower(2, "\u7761\u83B2"), hit(".sl-sample"), chooseFlower(0, "\u767D\u6885")],
    "71": [
      hit('.sl-row[aria-level="1"]', 1),
      hit('.sl-row[aria-level="2"]', 2),
      ...hits('.sl-row[aria-level="1"]', 0, 0),
      hit('.sl-row[aria-level="2"]'),
      hit('.sl-row[aria-level="1"]', 1)
    ],
    "72": [...rename("\u7A97\u524D\u5FAE\u96E8"), ...rename("\u6A90\u4E0B\u521D\u6674")],
    "73": [hit(".g-secret button")],
    "74": [hit(".g-dial"), hit('[aria-label="\u589E\u52A0\u5C0F\u65F6"]'), patch({ hour: 11, minute: 45 }), patch({ hour: 8, minute: 15 })],
    "75": [...wind("225", "4"), ...wind("45", "2")],
    "76": hits(".g-option", 1, 2, 0, 1, 2, 0)
  };

  // materials/herbarium/src/demo-late.js
  var click2 = (selector, i = 0) => ({ tap }) => tap(selector, i);
  var edit = (selector, text, i = 0) => ({ input }) => input(selector, text, i);
  var press2 = (selector, name) => ({ key }) => key(selector, name);
  var change = (fields) => ({ set }) => set(fields);
  var menu = click2(".h-mtrigger");
  var command = (index) => click2(".h-mboard button", index);
  var column = (i) => click2(".h-mbar button", i);
  var garden = (i) => click2(".h-mpaths button", i);
  var second = click2(".h-mstops button", 1);
  var send2 = click2(".h-moutbox .h-mtrigger");
  var faces = click2(".h-t-more");
  var all = click2(".h-t-shells .h-t-head button");
  var hex = (text) => ({ input, key }) => {
    input(".h-t-hex input", text);
    key(".h-t-hex input", "Enter");
  };
  var calendar = click2(".h-dtrigger");
  var cell = (n) => click2(".h-dgrid button", n - 1);
  var deliver = click2('.h-b-mail [type="submit"]');
  var crop = (i) => click2(".h-b-controls button", i);
  var swatch = click2(".i-chip");
  var shade = (i) => click2(".i-shade", i);
  var palette = click2(".i-list");
  var run = press2(".i-commands input", "Enter");
  var example = click2(".i-boat > div button");
  var move = (name) => press2('.i-stack [data-key="0"]', name);
  var late = {
    "77": [menu, command(0), menu, command(1)],
    "78": [menu, command(0), menu, command(1)],
    "79": [
      column(0),
      ({ tap, value }) => tap(".h-mboard button", (value.page + 1) % 3),
      column(1),
      command(0),
      column(2),
      command(0)
    ],
    "80": [garden(2), second, garden(0), second, garden(1), second],
    "81": [
      click2(".h-mwindow .h-mtrigger"),
      edit(".h-mrename input", "\u6708"),
      ({ input, value }) => input(".h-mrename input", value.title === "\u6708\u7167\u897F\u7A97" ? "\u6708\u51FA\u4E1C\u5C71" : "\u6708\u7167\u897F\u7A97"),
      click2('.h-mrename [type="submit"]')
    ],
    "82": [send2, send2, ({ root, tap }) => {
      if (root.querySelector(".h-mtoast button")) tap(".h-mtoast button");
    }],
    "83": [faces, click2('[data-face="5"]'), faces, click2(".h-t-globe"), click2('[data-face="0"]')],
    "84": [click2(".h-t-option", 2), click2(".h-t-option", 0), all, all, click2(".h-t-option", 1)],
    // Returning to a scrolled-away preview may resume with a tag already removed.
    "85": [({ value, tap }) => {
      if (value.items.length < 4) tap(".h-t-tags .h-t-head button");
      else if (value.selected.includes(2)) tap('.h-t-tag [aria-label^="\u79FB\u9664"]', 2);
      else tap(".h-t-tag", 2);
    }],
    "86": [change({ start: "09:30" }), change({ end: "21:45" }), change({ end: "04:20" }), change({ start: "06:15", end: "18:40" })],
    "87": [change({ s: 76, b: 62 }), change({ s: 29, b: 95 }), change({ s: 55, b: 45 }), change({ s: 41, b: 83 })],
    "88": [hex("#739B87"), hex("#9585AF"), hex("#D4849A")],
    "89": [change({ h: 217 }), change({ a: 36 }), change({ h: 343 }), change({ a: 100 })],
    "90": [edit(".h-ddigit input", "26", 2), change({ date: "2026-08-05" }), change({ date: "2026-03-17" })],
    "91": [calendar, cell(24), calendar, cell(8)],
    "92": [cell(4), cell(13), cell(17), cell(26)],
    "93": [edit(".h-ddigit input", "12", 2), change({ end: "2026-05-12" }), change({ start: "2026-04-04", end: "2026-04-21" })],
    "94": [calendar, cell(24), click2(".h-dhead button", 1), cell(10), calendar, cell(5), cell(18)],
    "95": [cell(4), cell(6), cell(10), cell(1), cell(5)],
    "96": [cell(6), cell(10), cell(3), cell(5)],
    "97": [cell(2), cell(5), cell(11), cell(7)],
    "98": [cell(4), cell(11), cell(2), cell(7)],
    "99": [
      ({ input, key }) => {
        input(".h-b-field input", "\u767D");
        key(".h-b-field input", "Enter");
      },
      edit(".h-b-field input", "\u767D\u7389\u5170"),
      edit(".h-b-field input", "\u767D\u7389\u5170\u82B1\u82DE")
    ],
    "100": [
      ({ value, input }) => input(".h-b-mail input", value.name === "\u51E4\u4ED9\u82B1" ? "\u7D2B\u8309\u8389" : "\u51E4\u4ED9\u82B1"),
      ({ value, input }) => input(".h-b-mail input", value.name === "\u51E4\u4ED9\u82B1" ? "seed@example.com" : "flora@example.com", 1),
      change({ fail: true }),
      deliver,
      deliver
    ],
    // Signal the focus pose without moving the user's caret or opening a mobile keyboard.
    "101": [
      ({ root, input }) => {
        root.querySelector(".h-b-label input").dispatchEvent(new FocusEvent("focus"));
        input(".h-b-label input", "\u897F");
      },
      edit(".h-b-label input", "\u897F\u6E56"),
      edit(".h-b-label input", "\u897F\u6E56\u5B64\u5C71\u5317\u9E93"),
      ({ root, input }) => {
        root.querySelector(".h-b-label input").dispatchEvent(new FocusEvent("blur"));
        input(".h-b-label input", "");
      }
    ],
    "102": [crop(0), change({ x: 0.84, y: 0.3 }), crop(2), press2(".h-b-view", "Home"), crop(1)],
    "103": [crop(1), crop(0)],
    "104": [swatch, edit(".i-trans input", "35"), edit(".i-trans input", "95"), edit(".i-trans input", "80"), swatch],
    "105": [shade(5), shade(1), shade(5), shade(1)],
    "106": [({ root, value, tap }) => {
      if (value.depth !== 3) tap(".i-place button");
      else if (root.querySelector('.i-path nav [aria-expanded="true"]')) tap(".i-ancestors button");
      else tap(".i-path nav [aria-expanded]");
    }],
    "107": [
      palette,
      ({ input, value }) => input(".i-commands input", ["\u677E\u4E0B", "\u6E56\u4E0A", "\u96E8\u540E"][value.page]),
      run,
      palette,
      edit(".i-commands input", "\u6B63\u6587"),
      run
    ],
    // The built-in sample stays local. Never activate the file picker.
    "108": [example, example],
    "109": [move("ArrowDown"), move("ArrowDown"), move("Enter"), move("Home"), move("Enter")]
  };

  // materials/herbarium/src/player.js
  var score = { ...early, ...mid, ...late };
  function step(scene) {
    const { root, handle, number } = scene;
    const el = (selector, index = 0) => {
      const node = root.querySelectorAll(selector)[index];
      if (!node) throw Error(`${number} \u7F3A\u5C11\u6F14\u793A\u76EE\u6807 ${selector} [${index}]`);
      return node;
    };
    const actions = score[number];
    actions[scene.beat++ % actions.length]({
      root,
      value: handle.value,
      set: handle.set,
      tap: (selector, i) => el(selector, i).click(),
      key: (selector, key, i) => el(selector, i).dispatchEvent(
        new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true })
      ),
      input(selector, text, i) {
        const field = el(selector, i);
        field.value = text;
        field.dispatchEvent(new Event("input", { bubbles: true }));
      }
    });
  }
  function createPlayer(host, options, byNumber, paintTheme) {
    const pool = [], scenes = /* @__PURE__ */ new Map(), controllers = /* @__PURE__ */ new Map();
    let scope, button, clock, visible, round, inView;
    const playing = () => !!scope;
    const hide = (slot) => {
      const scene = scenes.get(slot);
      if (!scene) return;
      scene.handle.unmount();
      scene.layer.remove();
      if (scene.theme) paintTheme(slot);
      slot.parentElement.classList.remove("performing");
      scenes.delete(slot);
    };
    function reveal(slot) {
      if (scenes.has(slot) || !slot.isConnected) return;
      const number = slot.dataset.plant;
      const theme = number === "03" || number === "50";
      const lane = Number(slot.dataset.lane || 0);
      const i = theme && !slot.closest(".plant-detail") ? number === "03" ? 1 : 2 : lane;
      if (!controllers.has(i)) {
        const garden2 = pool[i] ??= window.JingtingHerbarium.create();
        garden2.prepareDemo(options(slot));
        controllers.set(i, garden2);
      }
      const layer = document.createElement("div");
      layer.className = "plant-movie";
      layer.inert = true;
      layer.setAttribute("aria-hidden", "true");
      layer.dataset.demo = number;
      slot.after(layer);
      if (theme && !slot.closest('[data-axis="night"]')) layer.classList.add("local-theme");
      const handle = controllers.get(i).mount(
        layer,
        byNumber.get(number).key,
        theme ? { onChange: (v) => paintTheme(slot, v) } : {}
      );
      if (number === "62a" || number === "60a") handle.set({ index: 0 });
      slot.parentElement.classList.add("performing");
      scenes.set(slot, { layer, theme, number, handle, root: layer.shadowRoot, beat: /^(05|09|14)/.test(number) ? round : 0 });
    }
    function tick() {
      if (!scope || document.hidden || !inView) return;
      round++;
      for (const scene of scenes.values()) {
        try {
          step(scene);
        } catch (error) {
          console.error("\u6F14\u793A\u51FA\u9519", scene.number, error);
          stop();
          return;
        }
      }
      if (scenes.size) clock = setTimeout(tick, options().slow ? 4e3 : 1650);
    }
    function stop() {
      clearTimeout(clock);
      visible?.disconnect();
      for (const slot of scenes.keys()) hide(slot);
      controllers.clear();
      button?.setAttribute("aria-pressed", "false");
      scope = button = visible = null;
    }
    function start(container, trigger) {
      stop();
      inView = true;
      round = 0;
      scope = container;
      button = trigger;
      button.setAttribute("aria-pressed", "true");
      const slots = scope.querySelectorAll(".plant-slot");
      const group = scope.classList.contains("plant-group");
      if (group) {
        if (trigger.getBoundingClientRect().bottom > innerHeight - 175) {
          scope.scrollIntoView({ block: "start", behavior: "instant" });
        }
      }
      const observer = visible = new IntersectionObserver((entries) => {
        if (scope !== container || visible !== observer) return;
        const wasEmpty = !scenes.size;
        for (const row of entries) {
          if (row.target === container) {
            clearTimeout(clock);
            inView = row.isIntersecting;
            if (inView) clock = setTimeout(tick, 320);
            continue;
          }
          if (row.isIntersecting) reveal(row.target);
          else hide(row.target);
        }
        if (!scenes.size) clearTimeout(clock);
        else if (wasEmpty && group) clock = setTimeout(tick, 320);
      });
      if (group) {
        for (const slot of slots) visible.observe(slot);
      } else {
        for (const slot of slots) reveal(slot);
        visible.observe(container);
      }
    }
    function takeOver(e) {
      if (scope && e.isTrusted && e.target.closest?.(".plant-slot")) stop();
    }
    for (const event of ["pointerdown", "focusin", "click"]) host.addEventListener(event, takeOver, true);
    window.addEventListener("keydown", (e) => {
      if (scope && e.key === "Escape") stop();
    }, true);
    document.addEventListener("visibilitychange", () => {
      clearTimeout(clock);
      if (!document.hidden && scope && scenes.size) clock = setTimeout(tick, 450);
    });
    function setNight(night) {
      for (const garden2 of controllers.values()) garden2.configure({ night });
    }
    return { start, stop, playing, setNight, refresh() {
      if (scope) start(scope, button);
    } };
  }

  // materials/collections.js
  window.createCollection = function createCollection({ groups, items }, { buildToc, store, playBtn, getNight, onNight }) {
    const $ = (selector) => document.querySelector(selector);
    const host = $("#herbs"), side = $("#plantSide"), byNumber = new Map(items.map((item) => [item.n, item]));
    const path = (n) => "#herbarium" + (n ? "/" + n : "");
    const flags = { branches: store.get("branches") === "1", mono: store.get("mono") === "1", slow: false };
    const settings = (slot) => {
      const options = { ...flags, night: getNight() };
      const lane = Number(slot?.dataset.lane);
      if (slot && ["branches", "night", "mono"].includes(compare)) options[compare] = !!lane;
      return options;
    };
    let compare = "";
    const player = createPlayer(host, settings, byNumber, paintTheme);
    const alternates = [];
    const play = (label) => playBtn(label).outerHTML;
    const numbered = (text) => text.replace(/^(\d)([a-z]?)$/, "0$1$2");
    const normalize = (text) => text.normalize("NFKC").replace(/\s+/g, "").toLowerCase();
    const names = items.filter((x) => x.n === x.root);
    const sections = groups.map((label, i) => ({ label, id: "herbs-group-" + i, rows: items.filter((x) => x.group === i) }));
    const modes = [["branches", "\u5F62\u6001", "\u6807\u51C6", "\u679D\u53F6"], ["night", "\u4E3B\u9898", "\u767D\u5929", "\u9ED1\u591C"], ["mono", "\u98CE\u683C", "\u4E0A\u8272", "\u6781\u7B80"], ["slow", "\u901F\u5EA6", "\u539F\u901F", "\u6162\u653E"]];
    let current, engine, loaded, cleanupCover, observer, renderId = 0;
    let lastCard;
    const mounted = /* @__PURE__ */ new Map();
    const index = [
      ["\u52A8\u4F5C \xB7 Action", [1, 2, 15, 76]],
      ["\u8868\u5355 \xB7 Form", [70, 59, 43, 72, 99, 100, 84, 64, 101, 66, 58, 21, 35, 6, 5, 85, 65]],
      ["\u989C\u8272 \xB7 Color", [22, 87, 88, 89, 104, 105]],
      ["\u65E5\u671F \xB7 Dates", [32, 90, 91, 93, 94, 92, 74, 86, 95, 96, 97, 98]],
      ["\u901A\u7528 \xB7 General", [3, 50, 60, 9, 69, 81, 77, 25, 78, 75, 26, 68, 83, 102, 109]],
      ["\u7F16\u8F91 \xB7 Editing", [53, 10, 11, 12, 13, 14, 16, 36, 44, 73, 108]],
      ["\u9009\u62E9\u4E0E\u8C03\u8282 \xB7 Controls", [4, 18, 7, 62, 17, 24, 19, 20, 23]],
      ["\u5361\u7247 \xB7 Cards", [27, 28, 29, 30, 31, 33, 34, 42, 56, 61, 63]],
      ["\u53CD\u9988 \xB7 Feedback", [37, 38, 39, 40, 41, 45, 46, 52, 55, 82]],
      ["\u5BFC\u822A \xB7 Navigation", [8, 47, 48, 49, 51, 54, 57, 67, 71, 79, 80, 103, 106, 107]]
    ];
    const titles = new Set(names.map((x) => x.title).filter((t, i, all2) => all2.indexOf(t) !== i));
    const link = (n) => {
      const x = byNumber.get(numbered(String(n)));
      const plant = titles.has(x.title) ? `<small>${x.plant}</small>` : "";
      return `<a href="${path(x.n)}" data-n="${x.n}">${x.title}${plant}</a>`;
    };
    const small = matchMedia("(max-width: 860px)");
    side.innerHTML = '<a class="ov" href="#herbarium">\u5168\u90E8\u7EC4\u4EF6</a>' + index.map(
      ([title, ids]) => `<h2>${title}</h2>${ids.map(link).join("")}`
    ).join("");
    function revealCurrent() {
      const active = side.querySelector("[aria-current]");
      const rail = small.matches ? side : $("#sidewrap");
      if (!active || side.hidden || !$("#sidewrap").open) return;
      const y = active.getBoundingClientRect().top - rail.getBoundingClientRect().top;
      if (y < 0 || y + active.offsetHeight > rail.clientHeight) rail.scrollTop += y - rail.clientHeight * 0.36;
    }
    function selectIndex(active) {
      side.querySelector("[aria-current]")?.removeAttribute("aria-current");
      active.setAttribute("aria-current", "page");
      if (!small.matches) requestAnimationFrame(revealCurrent);
    }
    $("#sidewrap").addEventListener("toggle", revealCurrent);
    const controls = (single = false) => `<div class="plant-options">${single ? '<div class="plant-knobs">' : ""}${modes.map(([key, title, ...labels]) => `<div role="group" aria-label="${title}" data-choices="${key}">${labels.map((label, value) => {
      const active = (key === "night" ? getNight() : flags[key]) === !!value;
      return `<button type="button" data-mode="${key}" aria-pressed="${active}" data-val="${value}">${label}</button>`;
    }).join("")}</div>`).join("")}${single ? "</div>" + play("\u81EA\u52A8\u64AD\u653E") : ""}</div>`;
    const stage = (x, lane = 0) => `<div class="plant-stage"><div class="plant-slot" data-plant="${x.n}" data-lane="${lane}"></div></div>`;
    function search(t) {
      t = numbered(normalize(t));
      const exact = byNumber.get(t);
      const rows = items.filter((x) => x !== exact && (x.root === t || x.n.startsWith(t) || normalize(x.plant + x.title + x.type + x.note).includes(t) || engine?.matches(engine.catalog.find((y) => y.id === x.key), t)));
      return (exact ? [exact, ...rows] : rows).slice(0, 9).map((x) => ({ slug: path(x.n).slice(1), zh: x.n + "\u3000" + x.title, reka: x.plant }));
    }
    function load() {
      if (engine) return Promise.resolve(engine);
      return loaded ||= new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "herbarium/herbarium.js";
        script.onload = () => resolve(window.JingtingHerbarium);
        script.onerror = () => reject(Error("\u8BF7\u68C0\u67E5\u7EC4\u4EF6\u6587\u4EF6\u662F\u5426\u9F50\u5168"));
        document.head.append(script);
      }).then((api) => {
        engine = api.create(settings());
        engine.linkTheme(onNight, () => compare !== "night");
        return engine;
      }).catch((error) => {
        loaded = null;
        throw error;
      });
    }
    function setNight(night) {
      for (const button of host.querySelectorAll("[data-mode=night]")) {
        button.setAttribute("aria-pressed", String(night === (button.dataset.val === "1")));
      }
      if (compare !== "night") {
        engine?.configure({ night });
        alternates.forEach((garden2) => garden2.configure({ night }));
        player.setNight(night);
      }
      refreshCode();
    }
    function paintTheme(slot, night) {
      if (compare !== "night") return;
      const panel = slot.closest("figure");
      if (!panel) return;
      panel.dataset.night = String(night ?? mounted.get(slot)?.value ?? settings(slot).night);
      panel.querySelector("figcaption").textContent = panel.dataset.night === "true" ? "\u9ED1\u591C" : "\u767D\u5929";
    }
    function card(x) {
      return `<article class="plant-card">
      ${stage(x)}
      <a href="${path(x.n)}" aria-label="${x.n} ${x.plant} \xB7 ${x.title}">
       <span><small>${x.n}</small>${x.title}</span><em>${x.plant}</em>
      </a></article>`;
    }
    function overview() {
      return `<div class="garden-intro">
      <div><h1>\u767E\u8349\u96C6<span>\u9759\u6C40</span></h1><p>${names.length} \u4E2A\u7EC4\u4EF6\u3000\xB7\u3000${items.length - names.length} \u6B3E\u5F02\u7A3F</p></div>
      <div id="cover"></div></div>${controls()}${sections.map((g) => `<section id="${g.id}" class="plant-group"><h2>${g.label} <small>${g.rows.length}</small>${play("\u64AD\u653E\u8FD9\u4E00\u7EC4")}</h2>
        <div class="plant-cards">${g.rows.map(card).join("")}</div></section>`).join("")}`;
    }
    function detail(x) {
      const [category] = index.find(([, ids]) => ids.includes(Number(x.root)));
      const family = items.filter((y) => y.root === x.root);
      const alternatives = family.map((y) => `<a href="${path(y.n)}" ${x === y ? 'aria-current="page"' : ""}>${y.n}\u3000${y.plant}</a>`).join("");
      const i = items.indexOf(x);
      return `<div class="plant-detail">
      <a class="eyebrow" href="#herbarium">\u5168\u90E8\u7EC4\u4EF6</a>\u3000/\u3000${category}
      <div class="head"><h1>${x.title}</h1><span>${x.n}\u3000${x.plant}</span></div>
      <p class="lede">${x.note}</p>
      <section id="plant-demo">
        <div class="plant-views">
          ${family.length > 1 ? `<nav class="plant-variants" aria-label="\u540C\u53F7\u6837\u5F0F">${alternatives}</nav>` : ""}
          <div class="plant-axis" role="group" aria-label="\u5E76\u6392\u5BF9\u7167" hidden>
            ${family.length > 1 ? '<button type="button" data-axis="design">\u591A\u8BBE\u8BA1</button>' : ""}
            <button type="button" data-axis="branches">\u6807\u51C6\u4E0E\u679D\u53F6</button>
            <button type="button" data-axis="night">\u767D\u5929\u4E0E\u9ED1\u591C</button>
            <button type="button" data-axis="mono">\u4E0A\u8272\u4E0E\u6781\u7B80</button>
          </div>
          <button class="plant-compare" type="button" aria-expanded="false" aria-controls="plant-results">
            <svg width="17" height="16" viewBox="0 0 17 16" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true"><rect x="1" y="2" width="6" height="12" rx="1.4"/><rect x="10" y="2" width="6" height="12" rx="1.4"/></svg>
            <span>\u5E76\u6392\u64AD\u653E</span>
          </button>
        </div>
        ${controls(true)}
        <div id="plant-results"><div class="plant-preview">${stage(x)}</div></div>
      </section>
      <section class="sec" id="plant-install">
        <h2>\u600E\u4E48\u7528</h2>
        <p>\u4E0B\u8F7D\u72EC\u7ACB HTML\uFF0C\u53CC\u51FB\u5373\u53EF\u79BB\u7EBF\u8BD5\u73A9\u3002\u63A5\u5165\u5DF2\u6709\u9879\u76EE\u65F6\uFF0C\u628A\u4ED3\u5E93\u91CC <code>docs/herbarium</code> \u6574\u4E2A\u76EE\u5F55\u653E\u5728\u9875\u9762\u65C1\uFF0C\u518D\u590D\u5236\u4EE3\u7801\u3002</p>
        <div class="plant-actions">
          <button type="button" data-export="file">\u4E0B\u8F7D HTML</button>
          <button type="button" data-export="code">\u590D\u5236\u4EE3\u7801</button>
          <button type="button" data-export="prompt">\u590D\u5236 Prompt</button>
          <output aria-live="polite"></output>
        </div>
        <pre tabindex="0"></pre>
      </section>
      <nav class="plant-neighbours" aria-label="\u6309\u7F16\u53F7\u6D4F\u89C8">
      ${i ? `<a href="${path(items[i - 1].n)}">\u2190 ${items[i - 1].n}\u3000${items[i - 1].plant}</a>` : "<span></span>"}
      ${i + 1 < items.length ? `<a href="${path(items[i + 1].n)}">${items[i + 1].n}\u3000${items[i + 1].plant} \u2192</a>` : ""}
      </nav></div>`;
    }
    function present(axis) {
      player.stop();
      const view = $("#plant-results"), nav = $(".plant-variants"), toggle = $(".plant-compare");
      const tabs = $(".plant-axis");
      for (const slot of view.querySelectorAll(".plant-slot")) {
        observer?.unobserve(slot);
        unmount(slot);
      }
      compare = axis;
      const sideBySide = !!axis;
      if (nav) nav.hidden = sideBySide;
      tabs.hidden = !sideBySide;
      toggle.setAttribute("aria-expanded", String(sideBySide));
      toggle.querySelector("span").textContent = sideBySide ? "\u6536\u8D77\u5BF9\u7167" : "\u5E76\u6392\u64AD\u653E";
      for (const button of tabs.children) button.setAttribute("aria-pressed", String(button.dataset.axis === axis));
      for (const controls2 of host.querySelectorAll("[data-choices]")) {
        controls2.hidden = controls2.dataset.choices === axis;
      }
      view.dataset.axis = axis;
      const x = current;
      const list = axis === "design" ? items.filter((y) => y.root === x.root).map((y) => [y, y.n + "\u3000" + y.plant, 0]) : (modes.find(([key]) => key === axis)?.slice(2) ?? []).map((label, i) => [x, label, i]);
      view.dataset.count = sideBySide ? list.length : 1;
      view.dataset.root = x.root;
      view.innerHTML = sideBySide ? list.map(([y, label, lane]) => `<figure class="plant-preview"${axis === "night" ? ' data-night="' + !!lane + '"' : ""}>
      <figcaption>${label}</figcaption>${stage(y, lane)}</figure>`).join("") : `<div class="plant-preview">${stage(x)}</div>`;
      if (axis === "design" && list.at(-1)[0] === x) view.scrollLeft = view.scrollWidth;
      else view.scrollLeft = 0;
      for (const slot of view.querySelectorAll(".plant-slot")) observer?.observe(slot);
      if (sideBySide) player.start(view, $(".plant-options .play"));
      else engine.configure(settings());
    }
    function controller(slot) {
      const lane = Number(slot.dataset.lane);
      if (!lane) return engine;
      if (!alternates[lane]) {
        const garden2 = alternates[lane] = window.JingtingHerbarium.create();
        garden2.linkTheme(onNight, () => compare !== "night");
      }
      return alternates[lane];
    }
    function mount(slot) {
      if (!slot.isConnected || mounted.has(slot)) return;
      const item = byNumber.get(slot.dataset.plant);
      slot.style.minHeight = "";
      const garden2 = controller(slot);
      garden2.configure(settings(slot));
      const local = compare === "night" && ["camellia", "b12"].includes(item.key);
      mounted.set(slot, garden2.mount(slot, item.key, local ? { onChange: (v) => paintTheme(slot, v) } : {}));
      slot.classList.add("is-ready");
    }
    function unmount(slot) {
      if (!mounted.has(slot)) return;
      slot.style.minHeight = slot.offsetHeight + "px";
      slot.classList.remove("is-ready");
      mounted.get(slot).unmount();
      mounted.delete(slot);
    }
    function leave() {
      player.stop();
      compare = "";
      renderId++;
      observer?.disconnect();
      cleanupCover?.();
      cleanupCover = null;
      for (const slot of mounted.keys()) unmount(slot);
      host.replaceChildren();
      current = null;
    }
    function show(number) {
      const returning = !!current;
      leave();
      const id = renderId;
      const x = current = byNumber.get(numbered(number.toLowerCase()));
      const title = x ? x.title + " \xB7 " + x.plant : "\u767E\u8349\u96C6";
      document.title = title + " \xB7 toskaUI";
      $("#sumCur").textContent = x ? x.title : "\u5168\u90E8\u7EC4\u4EF6";
      const active = side.querySelector(x ? '[data-n="' + x.root + '"]' : ".ov");
      selectIndex(active);
      host.innerHTML = x ? detail(x) : overview();
      refreshCode();
      buildToc(x ? [{ id: "plant-demo", label: "\u9884\u89C8" }, { id: "plant-install", label: "\u600E\u4E48\u7528" }] : sections);
      const anchor = returning && !x && lastCard && host.querySelector('[data-plant="' + lastCard.n + '"]');
      const anchorTop = lastCard?.top;
      let restoring = !!anchor;
      if (anchor) {
        window.scrollBy(0, anchor.getBoundingClientRect().top - anchorTop);
      } else window.scrollTo(0, 0);
      if (!x) lastCard = null;
      host.setAttribute("aria-busy", "true");
      for (const b of host.querySelectorAll(".play,.plant-compare")) b.disabled = true;
      load().then((garden2) => {
        if (id !== renderId) return;
        garden2.configure(settings());
        const branch = $("#cover");
        if (branch) cleanupCover = garden2.cover(branch);
        observer = new IntersectionObserver((rows) => {
          if (id !== renderId) return;
          for (const row of rows) {
            if (row.isIntersecting) mount(row.target);
            else if (!row.target.matches(":focus-within") && !row.target.shadowRoot?.querySelector("dialog[open]")) unmount(row.target);
          }
          if (restoring && mounted.has(anchor)) {
            restoring = false;
            window.scrollBy(0, anchor.getBoundingClientRect().top - anchorTop);
          }
        }, { rootMargin: "380px 0px" });
        for (const slot of host.querySelectorAll(".plant-slot")) observer.observe(slot);
        for (const b of host.querySelectorAll(".play,.plant-compare")) b.disabled = false;
        host.removeAttribute("aria-busy");
      }).catch((err) => {
        if (id !== renderId) return;
        console.error(err);
        host.removeAttribute("aria-busy");
        host.insertAdjacentHTML("afterbegin", '<button class="retry" type="button">\u7EC4\u4EF6\u8BFB\u53D6\u5931\u8D25\uFF0C\u70B9\u6B64\u91CD\u65B0\u52A0\u8F7D</button>');
        $(".retry").onclick = () => show(number);
      });
    }
    function snippet(x, options) {
      return `<div id="plant"></div>
<script src="./herbarium/herbarium.js"><\/script>
<script>
  const garden = JingtingHerbarium.create(${JSON.stringify(options, null, 2).replaceAll("\n", "\n  ")})
  const plant = garden.mount('#plant', ${JSON.stringify(x.n === x.root ? +x.n : x.n)})
<\/script>`;
    }
    function refreshCode() {
      const pre = host.querySelector("pre");
      if (pre && current) pre.textContent = snippet(current, settings());
    }
    async function standalone(x, options) {
      const files = ["herbarium", "frames"];
      if (x.n === "83") files.push("portraits");
      const assets = await Promise.all(files.map(async (file) => {
        const res = await fetch("herbarium/" + file + ".js");
        if (!res.ok) throw Error(file);
        return res.text();
      }));
      const output = snippet(x, options).replace('<script src="./herbarium/herbarium.js"><\/script>', () => "<script>" + assets.join("\n").replace(/<\/script/gi, "<\\/script") + "<\/script>");
      const page = `<!doctype html><html lang="zh-CN"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${x.title} \xB7 ${x.plant}</title><style>body{margin:0;min-height:100svh;display:grid;place-items:center;background:${options.night ? "#090909" : "#f5f5f2"}}#plant{width:min(90vw,340px)}</style><body>${output}
<script>document.querySelector('#plant').addEventListener('baicao-change',e=>{if(['camellia','b12'].includes(e.detail.id))document.body.style.background=e.detail.value?'#090909':'#f5f5f2'})<\/script></body></html>`;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([page], { type: "text/html;charset=utf-8" }));
      a.download = x.n + "-" + x.plant + ".html";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 3e4);
    }
    host.addEventListener("click", async (e) => {
      const card2 = e.target.closest(".plant-card");
      if (card2 && e.target.closest("a")) {
        const slot = card2.querySelector(".plant-slot");
        lastCard = { n: slot.dataset.plant, top: slot.getBoundingClientRect().top };
      }
      const b = e.target.closest("button");
      if (!b) return;
      if (b.classList.contains("play")) {
        if (b.getAttribute("aria-pressed") === "true") player.stop();
        else player.start(b.closest(".plant-group") || $("#plant-results"), b);
      } else if (b.classList.contains("plant-compare")) {
        present(compare ? "" : $(".plant-variants") ? "design" : "branches");
      } else if (b.dataset.axis) {
        if (compare !== b.dataset.axis) present(b.dataset.axis);
        else if (!player.playing()) player.start($("#plant-results"), $(".plant-options .play"));
      } else if (b.dataset.mode) {
        if (b.getAttribute("aria-pressed") === "true") return;
        const key = b.dataset.mode;
        for (const other of b.parentNode.children) other.setAttribute("aria-pressed", String(other === b));
        if (key === "night") return onNight(b.dataset.val === "1", b);
        flags[key] = b.dataset.val === "1";
        if (key !== "slow") store.set(key, b.dataset.val);
        if (!compare) engine?.configure(settings());
        else for (const slot of mounted.keys()) controller(slot).configure(settings(slot));
        player.refresh();
        refreshCode();
      } else if (b.dataset.export) {
        const status = host.querySelector("output"), x = current, kind = b.dataset.export;
        const text = kind === "prompt" ? `\u8BBE\u8BA1\u4E00\u4E2A\u300C${x.plant}\u300D${x.title}\uFF0C\u4F7F\u7528${flags.branches ? "\u679D\u53F6" : "\u6807\u51C6"}\u7248\u3001${getNight() ? "\u9ED1\u591C" : "\u767D\u5929"}\u4E3B\u9898\u548C${flags.mono ? "\u6781\u7B80" : "\u4E0A\u8272"}\u98CE\u683C\u3002${x.note} \u8BA9\u6A21\u578B\u59FF\u6001\u8DDF\u968F\u64CD\u4F5C\u8FDB\u5EA6\u3002\u4FDD\u6301\u89E6\u63A7\u548C\u952E\u76D8\u53EF\u7528\uFF0C\u652F\u6301\u4E2D\u9014\u53CD\u5411\u548C\u51CF\u5F31\u52A8\u6001\u3002` : snippet(x, settings());
        b.disabled = true;
        if (kind === "file") {
          status.textContent = "\u6B63\u5728\u51C6\u5907\u2026";
          try {
            await standalone(x, settings());
            status.textContent = "\u5DF2\u751F\u6210 HTML";
          } catch {
            status.textContent = "\u8BF7\u4ECE\u7F51\u7AD9\u6253\u5F00\u540E\u4E0B\u8F7D";
          }
        } else {
          try {
            await navigator.clipboard.writeText(text);
            status.textContent = "\u5DF2\u590D\u5236";
          } catch {
            const pre = host.querySelector("pre");
            if (!pre || current !== x) return;
            pre.textContent = text;
            pre.focus();
            getSelection().selectAllChildren(pre);
            status.textContent = "\u5DF2\u9009\u4E2D\uFF0C\u8BF7\u624B\u52A8\u590D\u5236";
          }
        }
        b.disabled = false;
      }
    });
    return { show, leave, setNight, search };
  };
})();
