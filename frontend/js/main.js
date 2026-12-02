// Constantes
const WORLD = [[-90, -180], [90, 180]];
const TILES = {
  moon: "https://trek.nasa.gov/tiles/Moon/EQ/LRO_WAC_Mosaic_Global_303ppd_v02/1.0.0/default/default028mm/{z}/{y}/{x}.jpg",
  mars: "https://trek.nasa.gov/tiles/Mars/EQ/Mars_Viking_MDIM21_ClrMosaic_global_232m/1.0.0/default/default028mm/{z}/{y}/{x}.jpg"
};

// Elementos de la página
const home = document.getElementById("home");
const mapDiv = document.getElementById("map");
const backButton = document.getElementById("back");

// Mapa
const map = L.map("map", {
  crs: L.CRS.EPSG4326,
  minZoom: 1,
  maxZoom: 7,
  zoomSnap: 0.5
});

map.setView([0, 0], 1);

const pins = L.layerGroup().addTo(map);
let tileLayer = null;

// Mostrar el mundo elegido
function showWorld(world) {
  home.classList.add("hidden");
  mapDiv.classList.remove("hidden");
  backButton.classList.remove("hidden");
  map.invalidateSize();

  if (tileLayer) {
    map.removeLayer(tileLayer);
  }
  tileLayer = L.tileLayer(TILES[world], {
    noWrap: true,
    maxNativeZoom: 5,
    bounds: WORLD
  }).addTo(map);

  pins.clearLayers();
  fetch(`api/machines?world=${world}`)
    .then((response) => response.json())
    .then((machines) => {
      machines.forEach((machine) => {
        L.marker([machine.lat, machine.lng]).bindPopup(machine.name.es).addTo(pins);
      });
    });

  const zoom = map.getBoundsZoom(WORLD, true);
  map.setView([0, 0], zoom);
  map.setMinZoom(zoom);
}

// Botones de la portada
document.querySelectorAll("[data-world]").forEach((button) => {
  button.addEventListener("click", () => showWorld(button.dataset.world));
});

// Botón de volver al inicio
backButton.addEventListener("click", () => {
  mapDiv.classList.add("hidden");
  backButton.classList.add("hidden");
  home.classList.remove("hidden");
});