// The "spectacular approach": shrink the card, blow the poster up to fill
// the screen, then land it on the poster spot of the movie details page.

type Flight = {
  card: HTMLElement;
  poster: HTMLImageElement;
  bigSrc: string;
  movieId: number;
  navigate: () => void;
};

let inFlight = false;

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r(null)));

function boxOf(r: DOMRect) {
  return {
    left: `${r.left}px`,
    top: `${r.top}px`,
    width: `${r.width}px`,
    height: `${r.height}px`,
  };
}

// Wait for the details page to show up and its poster to finish loading
function findTarget(id: number, timeout: number): Promise<HTMLElement | null> {
  return new Promise((resolve) => {
    const start = performance.now();
    const check = () => {
      const el = document.querySelector<HTMLElement>(`[data-poster-target="${id}"]`);
      const img = el?.querySelector("img");
      if (el && (!img || img.complete)) return resolve(el);
      if (performance.now() - start > timeout) return resolve(el ?? null);
      requestAnimationFrame(check);
    };
    check();
  });
}

// Shiny white sparkles when the poster lands (same look as the opening screen)
const SVG_NS = "http://www.w3.org/2000/svg";

function starPath(x: number, y: number, size: number) {
  const n = size * 0.16;
  const w = size * 0.7;
  return `M ${x} ${y - size} L ${x + n} ${y - n} L ${x + w} ${y} L ${x + n} ${y + n} L ${x} ${y + size} L ${x - n} ${y + n} L ${x - w} ${y} L ${x - n} ${y - n} Z`;
}

// A point on the edge of the poster, pushed a little outside it
function edgePoint(rect: DOMRect, t: number, push: number) {
  const w = rect.width;
  const h = rect.height;
  const around = (w + h) * 2;
  let d = t * around;
  if (d < w) return { x: rect.left + d, y: rect.top - push };
  d -= w;
  if (d < h) return { x: rect.right + push, y: rect.top + d };
  d -= h;
  if (d < w) return { x: rect.right - d, y: rect.bottom + push };
  d -= w;
  return { x: rect.left - push, y: rect.bottom - d };
}

function sparkBurst(layer: HTMLElement, rect: DOMRect) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("class", "poster-flight-sparkles");
  svg.setAttribute("width", String(window.innerWidth));
  svg.setAttribute("height", String(window.innerHeight));
  svg.innerHTML = `
    <defs>
      <filter id="flight-glow" x="-100%" y="-100%" width="300%" height="300%">
        <feGaussianBlur stdDeviation="2" result="blur" />
        <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
    </defs>`;

  const group = document.createElementNS(SVG_NS, "g");
  group.setAttribute("filter", "url(#flight-glow)");

  // Sparkles popping all the way around the poster
  const count = 14;
  for (let i = 0; i < count; i++) {
    const t = (i + Math.random() * 0.6) / count;
    const { x, y } = edgePoint(rect, t, 6 + Math.random() * 14);
    const star = document.createElementNS(SVG_NS, "path");
    star.setAttribute("d", starPath(x, y, 6 + Math.random() * 9));
    star.setAttribute("fill", i % 4 === 0 ? "#FFF6D5" : "#ffffff");
    star.setAttribute("class", "sparkle");
    star.style.animationDelay = `${i * 0.05 + Math.random() * 0.1}s`;
    group.append(star);
  }

  // Two glints that shine on the poster corners
  const glints = [
    { x: rect.right - 14, y: rect.top + 16, size: 11, delay: 0.25 },
    { x: rect.left + 16, y: rect.bottom - 18, size: 8, delay: 0.6 },
  ];
  for (const g of glints) {
    const glint = document.createElementNS(SVG_NS, "path");
    glint.setAttribute("d", starPath(g.x, g.y, g.size));
    glint.setAttribute("fill", "#ffffff");
    glint.setAttribute("class", "flight-glint");
    glint.style.animationDelay = `${g.delay}s`;
    group.append(glint);
  }

  svg.append(group);
  layer.append(svg);

  // A shine that sweeps across the poster
  const sheen = document.createElement("div");
  sheen.className = "poster-flight-sheen";
  Object.assign(sheen.style, boxOf(rect));
  layer.append(sheen);
}

export async function launchPosterFlight({ card, poster, bigSrc, movieId, navigate }: Flight) {
  if (inFlight) return;
  inFlight = true;

  const layer = document.createElement("div");
  let target: HTMLElement | null = null;

  try {
    // 1. Shrink the card down
    await card.animate(
      [
        { transform: "scale(1)", filter: "brightness(1)" },
        { transform: "scale(0.78)", filter: "brightness(1.4)" },
      ],
      { duration: 220, easing: "cubic-bezier(.55,0,.75,.2)", fill: "forwards" }
    ).finished;

    // 2. Make a copy of the poster that floats above everything
    const from = poster.getBoundingClientRect();
    layer.className = "poster-flight-layer";

    const dim = document.createElement("div");
    dim.className = "poster-flight-dim";

    const img = document.createElement("img");
    img.className = "poster-flight-img";
    img.alt = "";
    img.src = poster.currentSrc || poster.src;
    Object.assign(img.style, boxOf(from), { borderRadius: "8px" });

    const flash = document.createElement("div");
    flash.className = "poster-flight-flash";

    layer.append(dim, img, flash);
    document.body.append(layer);
    poster.style.visibility = "hidden";

    // Swap in a sharper picture as soon as it loads
    const big = new window.Image();
    big.onload = () => {
      img.src = bigSrc;
    };
    big.src = bigSrc;

    // Start loading the details page while the show is going
    navigate();

    // 3. Blow it all the way up
    const full = {
      left: "0px",
      top: "0px",
      width: `${window.innerWidth}px`,
      height: `${window.innerHeight}px`,
    };
    dim.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: "forwards" });
    await img.animate(
      [
        { ...boxOf(from), borderRadius: "8px" },
        { ...full, borderRadius: "0px" },
      ],
      { duration: 700, easing: "cubic-bezier(.8,0,.15,1)", fill: "forwards" }
    ).finished;

    flash.animate([{ opacity: 0 }, { opacity: 0.9, offset: 0.25 }, { opacity: 0 }], {
      duration: 600,
      easing: "ease-out",
    });

    // While the details page loads, the poster gently glows so it never looks frozen
    const glow = img.animate(
      [{ filter: "brightness(1)" }, { filter: "brightness(1.25) saturate(1.2)" }],
      { duration: 900, direction: "alternate", iterations: Infinity, easing: "ease-in-out" }
    );
    const loadingText = document.createElement("p");
    loadingText.className = "poster-flight-loading";
    loadingText.textContent = "Launching your movie...";
    layer.append(loadingText);
    const showText = setTimeout(() => loadingText.classList.add("show"), 1200);

    [target] = await Promise.all([findTarget(movieId, 20000), wait(250)]);

    clearTimeout(showText);
    loadingText.remove();
    glow.cancel();

    if (!target) {
      await layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" }).finished;
      return;
    }

    target.style.opacity = "0";
    await nextFrame();
    await nextFrame();
    const to = target.getBoundingClientRect();

    // 4. Shrink back down and land in the poster spot (with a little bounce)
    dim.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: "ease-in", fill: "forwards" });
    await img.animate(
      [
        { ...full, borderRadius: "0px" },
        { ...boxOf(to), borderRadius: "14px" },
      ],
      { duration: 850, easing: "cubic-bezier(.3,1.25,.4,1)", fill: "forwards" }
    ).finished;

    target.style.opacity = "1";
    sparkBurst(layer, to);
    await img.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: "forwards" }).finished;
    await wait(1400);
  } finally {
    if (target) target.style.opacity = "1";
    layer.remove();
    inFlight = false;
  }
}
