/* Photo strip: which shot is open, and what the wheel does over it.
 *
 * Progressive enhancement: with JS off the strip still scrolls natively and
 * every photo stays in its uniform cropped state.
 *
 * No measuring at runtime - each card's aspect ratio is authored inline as
 * --ar, since the images are fixed and known. */
(function () {
  var strip = document.querySelector('.shots');
  if (!strip) return;

  var cards = Array.prototype.slice.call(strip.querySelectorAll('.shot'));
  if (!cards.length) return;

  var inside = false;      // pointer is over the row of photos
  var keyed = null;        // card holding keyboard focus
  var lastX = 0;
  var ticking = false;

  /* The strip carries ~150px of vertical padding so a popped photo is never
   * clipped. That padding belongs to the element, so a plain mouseenter fires
   * while the pointer is still above or below the photos. Test the row's real
   * band instead. */
  function overRow(e) {
    var r = cards[0].getBoundingClientRect();
    return e.clientY >= r.top && e.clientY <= r.bottom;
  }

  function cardUnder(x) {
    for (var i = 0; i < cards.length; i++) {
      var r = cards[i].getBoundingClientRect();
      if (x >= r.left && x <= r.right) return cards[i];
    }
    return null;
  }

  /* One rule: the photo nearest the pointer opens. Nothing else.
   *
   * There used to be a second rule - "while the strip is scrolling, open the
   * centred photo instead" - and the two fought. Hovering a card popped it,
   * scroll-snap re-evaluated and fired a scroll event, targeting flipped to
   * the centre card, the hovered one closed, snap settled, targeting flipped
   * back. That loop is what made the highlight blink and stopped the last
   * card ever holding focus.
   *
   * The centre rule was never needed: while you scroll, the cards slide under
   * a stationary pointer, so tracking the pointer already makes the pop
   * travel with the scroll. Same effect, one system, nothing to thrash. */
  function target() {
    if (keyed) return keyed;
    if (!inside) return null;
    var card = cardUnder(lastX) || nearestToPointer(lastX);
    return (card && mostlyVisible(card)) ? card : null;
  }

  /* A photo has to be nearly all in view before it may open.
   *
   * Without snap, cards can rest half-scrolled at either edge. Popping one
   * there grows it into the strip's clip boundary and it comes out sliced.
   * Snap had been hiding this by always parking cards fully in view. Edge
   * cards now stay shut until you scroll them in. */
  function mostlyVisible(card) {
    var s = strip.getBoundingClientRect();
    var r = card.getBoundingClientRect();
    var shown = Math.min(r.right, s.right) - Math.max(r.left, s.left);
    return shown >= r.width * 0.9;
  }

  // fallback for the gaps between photos, so the pop never drops out
  function nearestToPointer(x) {
    var best = null, bestGap = Infinity;
    cards.forEach(function (card) {
      var r = card.getBoundingClientRect();
      var gap = Math.abs((r.left + r.width / 2) - x);
      if (gap < bestGap) { bestGap = gap; best = card; }
    });
    return best;
  }

  function update() {
    ticking = false;
    var active = target();
    cards.forEach(function (card) {
      card.classList.toggle('is-focus', card === active);
    });
    strip.classList.toggle('has-focus', !!active);
  }

  function schedule() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  }

  /* Pointer over the photos: the wheel drives the strip sideways and the page
   * stays put. Over the padding, or once the strip has run out of travel, the
   * page takes the wheel back so you are never trapped. */
  strip.addEventListener('wheel', function (e) {
    /* Only take the wheel when the pointer is genuinely on the photos.
     *
     * The strip is ~150px taller than the row on each side, to give a popped
     * photo room. That padding belongs to the element, so without this test
     * the wheel was captured while the pointer was still in blank space above
     * or below - the strip would start sliding with nothing highlighted,
     * because the pop rightly wants you on a photo. Same boundary for both
     * now: on a photo, the strip moves; off it, the page does. */
    if (!overRow(e)) return;

    var max = strip.scrollWidth - strip.clientWidth;
    if (max <= 0) return;               // nothing to scroll

    /* Take whichever axis the gesture actually moved on. An earlier version
     * bailed out when deltaX dominated, on the theory that the browser would
     * scroll horizontally by itself. A laptop trackpad breaks that: a
     * two-finger swipe drifts across both axes, so some events arrive
     * deltaX-dominant and were handed back to a browser that then did
     * nothing with them. Handling both axes here means every event moves the
     * strip. */
    var delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (!delta) return;

    /* deltaMode says what the numbers mean. Most devices report pixels (0),
     * but some wheels report LINES (1), where a full notch is about 3 - so
     * scrollLeft += 3 moves three pixels and looks broken rather than absent.
     * Scale it into pixels. */
    if (e.deltaMode === 1) delta *= 16;            // lines
    else if (e.deltaMode === 2) delta *= strip.clientWidth;  // pages

    /* At either end, hand the wheel back to the page. Without this you reach
     * the last photo and the page refuses to scroll while the pointer is over
     * the strip, which reads as the page having frozen. */
    if ((delta > 0 && strip.scrollLeft >= max - 1) ||
        (delta < 0 && strip.scrollLeft <= 0)) return;

    /* passive:false is what makes preventDefault actually count. Without it
     * the browser ignores the call and the page scrolls underneath instead. */
    e.preventDefault();
    strip.scrollLeft += delta;
  }, { passive: false });

  // cards move under a still pointer, so the open one has to be recomputed
  strip.addEventListener('scroll', schedule, { passive: true });

  /* One handler, not per-card mouseenter. Card-level enter events can fire
   * before the strip has registered that the pointer is inside at all, which
   * left the hover unset and the centre photo opening instead of the one
   * being pointed at. */
  strip.addEventListener('mousemove', function (e) {
    lastX = e.clientX;
    inside = overRow(e);
    schedule();
  });

  strip.addEventListener('mouseleave', function () {
    inside = false;
    update();
  });

  window.addEventListener('resize', schedule);

  cards.forEach(function (card) {
    card.setAttribute('tabindex', '0');
    card.addEventListener('focus', function () { keyed = card; update(); });
    card.addEventListener('blur', function () { keyed = null; update(); });
  });

  update();
})();
