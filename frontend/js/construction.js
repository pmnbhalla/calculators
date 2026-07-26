/**
 * Construction & material estimator wiring. Reuses submitJsonForm and
 * apiErrorMessage from calculator.js. Length/area conversions are done
 * client-side (backend only deals in meters/m^2), same pattern as the
 * health calculators' metric/imperial toggle.
 */
const FT_TO_M = 0.3048;
const IN_TO_M = 0.0254;
const FT2_TO_M2 = 0.092903;

const CONSTRUCTION_UNIT_LABELS = {
  length: { metric: "Length (m)", imperial: "Length (ft)" },
  width: { metric: "Width (m)", imperial: "Width (ft)" },
  depth: { metric: "Depth (cm)", imperial: "Depth (in)" },
  area: { metric: "Area (m²)", imperial: "Area (ft²)" },
  room_length: { metric: "Room length (m)", imperial: "Room length (ft)" },
  room_width: { metric: "Room width (m)", imperial: "Room width (ft)" },
  tile_length: { metric: "Tile length (cm)", imperial: "Tile length (in)" },
  tile_width: { metric: "Tile width (cm)", imperial: "Tile width (in)" },
};

function initConcreteCalculator({ formId, endpoint }) {
  const form = document.getElementById(formId);
  if (!form) return;
  const resultsEl = document.getElementById(`${formId}-results`);
  wireUnitToggleWithLabels(form, CONSTRUCTION_UNIT_LABELS);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const system = activeUnitSystem(form);
    const toM = (v) => (system === "imperial" ? Number(v) * FT_TO_M : Number(v));

    submitJsonForm(
      form,
      endpoint,
      () => ({
        length_m: toM(form.length.value),
        width_m: toM(form.width.value),
        depth_m: system === "imperial" ? Number(form.depth.value) * IN_TO_M : Number(form.depth.value) / 100,
        bag_yield_m3: Number(form.bag_yield.value),
      }),
      (data) => renderConcreteResults(resultsEl, data),
      "Calculate"
    ).then((ok) => {
      if (!ok) resultsEl.classList.remove("is-visible");
    });
  });
}

function renderConcreteResults(container, data) {
  container.querySelector('[data-field="volume_m3"]').textContent = `${data.volume_m3} m³`;
  container.querySelector('[data-field="volume_yd3"]').textContent = `${data.volume_yd3} yd³`;
  container.querySelector('[data-field="bags_needed"]').textContent = data.bags_needed;
  container.classList.add("is-visible");
  container.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function initPaintCalculator({ formId, endpoint }) {
  const form = document.getElementById(formId);
  if (!form) return;
  const resultsEl = document.getElementById(`${formId}-results`);
  wireUnitToggleWithLabels(form, CONSTRUCTION_UNIT_LABELS);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const system = activeUnitSystem(form);
    const areaM2 = system === "imperial" ? Number(form.area.value) * FT2_TO_M2 : Number(form.area.value);

    submitJsonForm(
      form,
      endpoint,
      () => ({
        area_m2: areaM2,
        coats: Number(form.coats.value),
        coverage_m2_per_liter: Number(form.coverage.value),
      }),
      (data) => renderPaintResults(resultsEl, data),
      "Calculate"
    ).then((ok) => {
      if (!ok) resultsEl.classList.remove("is-visible");
    });
  });
}

function renderPaintResults(container, data) {
  container.querySelector('[data-field="liters_needed"]').textContent = `${data.liters_needed} L`;
  container.querySelector('[data-field="gallons_needed"]').textContent = `${data.gallons_needed} gal`;
  container.classList.add("is-visible");
  container.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function initTileCalculator({ formId, endpoint }) {
  const form = document.getElementById(formId);
  if (!form) return;
  const resultsEl = document.getElementById(`${formId}-results`);
  wireUnitToggleWithLabels(form, CONSTRUCTION_UNIT_LABELS);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const system = activeUnitSystem(form);
    const roomLengthM = system === "imperial" ? Number(form.room_length.value) * FT_TO_M : Number(form.room_length.value);
    const roomWidthM = system === "imperial" ? Number(form.room_width.value) * FT_TO_M : Number(form.room_width.value);
    const tileLengthM =
      system === "imperial" ? Number(form.tile_length.value) * IN_TO_M : Number(form.tile_length.value) / 100;
    const tileWidthM =
      system === "imperial" ? Number(form.tile_width.value) * IN_TO_M : Number(form.tile_width.value) / 100;

    submitJsonForm(
      form,
      endpoint,
      () => ({
        room_area_m2: roomLengthM * roomWidthM,
        tile_area_m2: tileLengthM * tileWidthM,
        wastage_percent: Number(form.wastage.value),
        tiles_per_box: form.tiles_per_box.value ? Number(form.tiles_per_box.value) : null,
      }),
      (data) => renderTileResults(resultsEl, data),
      "Calculate"
    ).then((ok) => {
      if (!ok) resultsEl.classList.remove("is-visible");
    });
  });
}

function renderTileResults(container, data) {
  container.querySelector('[data-field="tiles_needed"]').textContent = data.tiles_needed;
  container.querySelector('[data-field="area_with_wastage_m2"]').textContent = `${data.area_with_wastage_m2} m²`;
  container.querySelector('[data-field="boxes_needed"]').textContent = data.boxes_needed ?? "—";
  container.classList.add("is-visible");
  container.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
