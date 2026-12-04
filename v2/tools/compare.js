const archive = new URL("../docs/reviews/m01/", import.meta.url);
const anchor = {
  id: "anchor",
  label: "Original cathedral anchor",
  url: new URL("../../main-ref/Gothic%20Cathedral%20of%20Mist%20and%20Light.png", import.meta.url),
  smooth: true,
};
const panels = ["left", "right"].map(side => ({
  select: document.getElementById(side),
  canvas: document.getElementById(`${side}-image`),
  caption: document.getElementById(`${side}-caption`),
}));
const zoom = document.querySelector("#zoom");
const status = document.querySelector("#status");
const images = new Map();
const focus = { x: 0.5, y: 0.5 };

function fitCrop(width, height, scale, x, y) {
  const aspect = 640 / 360;
  const cropWidth = Math.min(width, height * aspect) / scale;
  const cropHeight = cropWidth / aspect;
  const left = Math.max(0, Math.min(width - cropWidth, width * x - cropWidth / 2));
  const top = Math.max(0, Math.min(height - cropHeight, height * y - cropHeight / 2));
  return [left, top, cropWidth, cropHeight];
}

function loadImage(source) {
  if (images.has(source.id)) return images.get(source.id);
  const image = new Image();
  image.src = source.url;
  const loaded = image.decode().then(() => image);
  images.set(source.id, loaded);
  return loaded;
}

let update = 0;
async function render() {
  const version = ++update;
  const scale = Number(zoom.value);
  await Promise.all(panels.map(async panel => {
    const source = panel.sources.find(item => item.id === panel.select.value);
    const ctx = panel.canvas.getContext("2d");
    try {
      const image = await loadImage(source);
      if (version !== update) return;
      const { naturalWidth: w, naturalHeight: h } = image;
      const [left, top, width, height] = fitCrop(w, h, scale, scale === 1 ? 0.5 : focus.x, scale === 1 ? 0.5 : focus.y);
      ctx.imageSmoothingEnabled = Boolean(source.smooth);
      ctx.drawImage(image, left, top, width, height, 0, 0, panel.canvas.width, panel.canvas.height);
      panel.crop = { left, top, width, height, w, h };
      const rect = `x ${left.toFixed(1)}, y ${top.toFixed(1)}, ${width.toFixed(1)}×${height.toFixed(1)} px`;
      const sample = source.snapshot ? ` Tick ${source.snapshot.tick}, DPR ${source.dpr}, staged pose.` : "";
      panel.caption.textContent = `${source.label}. Source ${w}×${h}. Crop ${rect}.${sample} ${source.smooth ? "Smooth reference scaling." : "Nearest capture scaling."}`;
    } catch {
      if (version !== update) return;
      ctx.clearRect(0, 0, panel.canvas.width, panel.canvas.height);
      panel.crop = null;
      panel.caption.textContent = `${source.label} is unavailable. Check that the source is present in this checkout.`;
    }
  }));
}

async function boot() {
  const rounds = [{ label: "", url: archive }];
  const before = new URL(location.href).searchParams.get("before");
  if (before && /^[a-z0-9_-]+$/i.test(before)) rounds.push({ label: `${before} · `, url: new URL(`${before}/`, archive) });
  const sources = [];
  for (const round of rounds) {
    try {
      const response = await fetch(new URL("manifest.json", round.url));
      if (!response.ok) throw Error("Capture report missing.");
      const { captures } = await response.json();
      sources.push(...captures.map(capture => ({
        ...capture,
        id: round.label + capture.file,
        label: `${round.label}${capture.label} (${capture.width}×${capture.height})`,
        url: new URL(capture.file, round.url),
      })));
    } catch {
      status.textContent = `A capture report is unavailable. Run node v2/tools/capture.mjs to create browser captures.`;
    }
  }
  sources.push(anchor);
  for (const panel of panels) {
    panel.sources = sources;
    panel.select.replaceChildren(...sources.map(source => new Option(source.label, source.id)));
    panel.select.addEventListener("change", render);
    panel.canvas.addEventListener("click", ({ clientX, clientY }) => {
      if (!panel.crop) return;
      const rect = panel.canvas.getBoundingClientRect();
      const x = (clientX - rect.left) / rect.width;
      const y = (clientY - rect.top) / rect.height;
      const { left, top, width, height, w, h } = panel.crop;
      focus.x = (left + x * width) / w;
      focus.y = (top + y * height) / h;
      if (zoom.value === "1") zoom.value = "2";
      render();
    });
  }
  panels[0].select.value = sources.find(source => source.id === "shaft-1x.png")?.id ?? sources[0].id;
  panels[1].select.value = sources.find(source => source.id === `${before} · shaft-1x.png`)?.id ?? anchor.id;
  zoom.addEventListener("change", render);
  await render();
}

boot();
