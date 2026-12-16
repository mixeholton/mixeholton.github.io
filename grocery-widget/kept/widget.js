// A grocery list to type into and tick off. Items live in the widget's own state.
const M = Modifier, P = ColorProvider;
const K = { ground: P("#FFFFFF", "#1F1F1F"), ink: P("#191919", "#EFEFEF"), soft: P("#595959", "#B7B7B7"), box: P("#EFEFEF", "#333333"), line: P("#A8A8A8", "#6E6E6E"),
  accent: P("#191919", "#EFEFEF"), onAccent: P("#FFFFFF", "#1F1F1F"), track: P("#D8D8D8", "#424242") };
// SYSTEM
const edge = ctx => (ctx.width < 150 || ctx.height < 130 ? 16 : 20);
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const heroSize = (value, room, most = 34) => [48, 34, 28].find(s => s <= most && [...String(value)].reduce((w, c) => w + (/[a-z .,:]/.test(c) ? 0.52 : c > '\u2E7F' ? 1 : 0.6), 0) * s <= room * 0.92) ?? 20;
const disc = (icon, says, onClick, fill, ink, m = M, size = 40, enabled = true) => FilledIconButton(m.size(size), { onClick, enabled, colors: IconButtonDefaults.filledIconButtonColors({ containerColor: fill, contentColor: ink }) }, Icon(icon, M.size(20), { bold: true, contentDescription: says }));
const tick = (done, ring, fill, mark, says) => Box((done ? M.size(22).background(fill, CircleShape) : M.size(22).border(2, ring, CircleShape)).semantics({ contentDescription: says }), { contentAlignment: Alignment.Center }, done ? Icon("check", M.size(14), { tint: mark, bold: true }) : null);
const fits = (room, pitch, ctx) => Math.max(1, Math.floor(room / (pitch * Math.min(ctx.fontScale, 1.2)) + (ctx.fontScale > 1 ? 0.15 : 0)));
const bytes = s => unescape(encodeURIComponent(JSON.stringify(s))).length;   // UTF-8
const isFull = s => s.items.length >= 100 || bytes(s) > 50000;   // the add control dims here; one more text of 500 letters still fits under 60,000
const fitText = (texts, size, room) => texts.find(t => t.length * 0.56 * size <= room * 0.9) ?? texts[texts.length - 1];

widget = {
  initialState: { items: [], next: 1 },
  actions: {
    add(ctx, a) {
      const names = String(a?.text ?? "").split(/[,\n]/).map(t => t.trim()).filter(Boolean);
      if (!names.length) throw new Error("Type an item");
      const s = ctx.state;
      if (isFull(s) || s.items.length + names.length > 100) throw new Error("The list is full");
      const items = [...names.map((name, i) => ({ id: s.next + i, name, got: false })), ...s.items];
      if (bytes({ ...s, items }) > 60000) throw new Error("The list is full");
      s.next += names.length;
      s.items = items;
    },
    toggle(ctx, a) { ctx.state.items = ctx.state.items.map(it => (it.id === a.id ? { ...it, got: !it.got } : it)); },
    clear(ctx) { ctx.state.items = ctx.state.items.filter(it => !it.got); },
  },
  render(ctx) {
    const W = ctx.width, H = ctx.height, E = edge(ctx), flat = H < 160, high = H >= 280, side = W >= 250 && !high;   // side: the 4x2 plan, head beside the list
    const list = ctx.state.items, n = list.length, got = list.filter(it => it.got).length, left = n - got, full = isFull(ctx.state);
    const middle = { verticalAlignment: Alignment.CenterVertically };
    const boxed = side && !flat && W >= 300, headW = !side ? W : boxed ? Math.round(W * 0.45) : 140;
    // the head: the count, and its noun when it fits
    const heroRoom = (flat ? W * 0.55 : headW) - 2 * E - 48, long = left || !n ? left + " to get" : "All got";
    const showLong = heroSize(long, heroRoom, flat ? 28 : 34) >= 28;
    const value = showLong ? long : String(left), hs = heroSize(value, heroRoom, flat ? 28 : 34);
    const title = showLong ? "Groceries" : "To buy";
    const add = disc(full ? "x" : "add", full ? "List full" : "Add an item", action("add"), K.accent, K.onAccent, M, 40, !full);
    const broom = Box(M.size(32).alpha(got ? 1 : 0).clip(CircleShape).border(1, K.line, CircleShape).clickable(action("clear"), { enabled: got > 0 }), { contentAlignment: Alignment.Center },
      Icon("broom", M.size(18), { tint: K.ink, contentDescription: "Clear " + got + " got" }));
    const label = say(title, 15, FontWeight.Normal, K.soft, M.weight(1));
    const hero = say(value, hs, FontWeight.Bold, K.ink, M.weight(1), { fontFeatureSettings: "tnum" });
    // the shape: a segment per item, got ones in the accent, the next one half lit. With no items: 1 half lit segment
    const bar = (high = 12) => n > 24
      ? Box(M.fillMaxWidth().height(high).clip(CircleShape).background(K.track), Box(M.fillMaxWidth(got / n).fillMaxHeight().background(K.accent)))
      : Row(M.fillMaxWidth().height(high), { horizontalArrangement: Arrangement.spacedBy(4) }, (n ? list : [0]).map((_, i) => Box(M.weight(1).fillMaxHeight().alpha(i === got ? 0.5 : 1).background(i <= got ? K.accent : K.track, RoundedCornerShape(6)))));
    // the rows
    const listW = side ? W - headW - (boxed ? 46 : E) : W - 2 * E, narrow = listW < 120, rs = narrow ? 13 : 15;
    const order = [...list].sort((a, b) => a.got - b.got);   // what is still to get comes first
    const row = (i, it, k) => Row(M.fillMaxWidth().fillParentMaxHeight(1 / k).toggleable(it.got, action("toggle", { id: it.id })), { ...middle, horizontalArrangement: Arrangement.spacedBy(narrow ? 8 : 12) },
      tick(it.got, K.soft, K.accent, K.onAccent, (it.got ? "Got, " : "To get, ") + (i + 1) + " of " + n), say(it.name, rs, FontWeight.Medium, it.got ? K.soft : K.ink, M.weight(1)));
    const rows = (m, k) => LazyColumn(m, itemsIndexed(order, { key: (i, it) => it.id }, (i, it) => row(i, it, k)));
    const empty = (m, inner) => Column(m.background(K.box, RoundedCornerShape(16)).padding({ horizontal: 12, vertical: 4 }), { verticalArrangement: Arrangement.Center, horizontalAlignment: Alignment.CenterHorizontally },
      inner >= 160 ? [Icon("checkCircleFilled", M.weight(1).fillMaxWidth().padding({ top: 12 }), { tint: K.soft }), Spacer(M.height(8))] : null,
      say(fitText(["Nothing to buy", "Empty"], 15, listW - 24), 15, FontWeight.Medium, K.ink, inner >= 160 ? M.padding({ bottom: 12 }) : M));
    const meta = say(fitText([got + " got of " + n, got + " of " + n], 15, side ? headW - 2 * E : listW), 15, FontWeight.Normal, K.soft, M, { fontFeatureSettings: "tnum" });
    const top = Row(M.fillMaxWidth().height(32), middle, label, broom), heroRow = Row(M.fillMaxWidth().height(44), { ...middle, horizontalArrangement: Arrangement.spacedBy(8) }, hero, add);
    const root = node => Surface({ color: K.ground, contentColor: K.ink }, node);
    if (flat) return root(Row(M.fillMaxSize().padding({ horizontal: E }), { ...middle, horizontalArrangement: Arrangement.spacedBy(8) },
      Column(M.weight(1), { verticalArrangement: Arrangement.spacedBy(2) }, say(title, 15, FontWeight.Normal, K.soft), say(value, hs, FontWeight.Bold, K.ink, M, { fontFeatureSettings: "tnum" })), broom, add));
    if (side) {   // wide: the count, how many are got, and the bar beside the list
      const head = Column(M.fillMaxHeight().width(headW).padding(E), top, Spacer(M.height(4)), heroRow, n && H >= 176 ? [Spacer(M.height(4)), meta] : null, Spacer(M.weight(1)), bar());
      const inner = H - (boxed ? 40 : 24);
      const m = boxed ? M.weight(1).fillMaxHeight().padding({ end: 16, vertical: 16 }) : M.weight(1).fillMaxHeight().padding({ end: n ? E : 16, vertical: n ? 12 : 16 });
      return root(Row(M.fillMaxSize(), head, !n ? empty(m, inner) : rows(boxed ? m.background(K.box, RoundedCornerShape(16)).padding({ horizontal: 14, vertical: 4 }) : m, Math.min(n, fits(inner, 40, ctx)))));
    }
    // small, tall, large: the head over the list
    const head = Column(M.fillMaxWidth().padding({ horizontal: E, top: E }), top, Spacer(M.height(4)), heroRow);
    const room = H - E - 32 - 4 - 44 - 8 - 16, pitch = 44 * Math.min(ctx.fontScale, 1.2);
    if (!high) {   // small: the bar under the count when there is room
      const showBar = H >= 190, inner = room - (showBar ? 24 : 0);
      return root(Column(M.fillMaxSize(), head, showBar ? Box(M.padding({ horizontal: E, top: 12 }), bar()) : null,
        !n ? empty(M.weight(1).fillMaxWidth().padding({ horizontal: 16, top: 8, bottom: 16 }), inner)
          : rows(M.weight(1).fillMaxWidth().padding({ horizontal: E, top: 8, bottom: E - 8 }), Math.min(n, fits(inner, 40, ctx)))));
    }
    // tall and large: with few rows the bar grows into a block that fills the rest
    const slots = fits(room - 120, 44, ctx);
    if (!n) return root(Column(M.fillMaxSize(), head, Column(M.weight(1).fillMaxWidth().padding({ horizontal: E, top: 12, bottom: E }), { verticalArrangement: Arrangement.spacedBy(12, Alignment.CenterVertically) },
      bar(Math.max(24, Math.round(room * 0.6))), say(fitText(["Nothing to buy yet", "Nothing to buy", "Empty"], 15, listW), 15, FontWeight.Medium, K.soft))));
    if (n > slots) return root(Column(M.fillMaxSize(), head, Column(M.padding({ horizontal: E, top: 12 }), bar(), Spacer(M.height(8)), meta),
      rows(M.weight(1).fillMaxWidth().padding({ horizontal: E, top: 8, bottom: E - 8 }), Math.min(n, fits(room - 48, 44, ctx)))));
    const blockH = room - n * pitch - 12, shapeH = Math.max(24, Math.min(160, Math.round(blockH * 0.6)));
    return root(Column(M.fillMaxSize(), head,
      rows(M.fillMaxWidth().height(n * pitch).padding({ horizontal: E }).padding({ top: 0 }), n),
      Column(M.weight(1).fillMaxWidth().padding({ horizontal: E, top: 12, bottom: E }), { verticalArrangement: Arrangement.spacedBy(8, Alignment.CenterVertically) }, bar(shapeH), meta)));
  },
};
