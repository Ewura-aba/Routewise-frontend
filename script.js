const searchForm = document.getElementById("search-form");
const routeList = document.getElementById("route-list");
const savedButton = document.getElementById("show-saved");
const API = "https://routewise-backend-nw4f.onrender.com/api/routes";
let allRoutes = [], visibleRoutes = [], savedOnly = false;
const savedIds = new Set(JSON.parse(localStorage.getItem("routewise-saved") || "[]"));
const modeNames = { "tro-tro": "Tro-tro", "shared-taxi": "Shared Taxi", bus: "Bus" };
function displayRoutes() {
  routeList.replaceChildren();
  const results = visibleRoutes.filter(route => !savedOnly || savedIds.has(route.id));
  if (!results.length) { routeList.textContent = savedOnly ? "No saved routes found." : "No matching routes found."; return; }
  results.forEach(route => {
    const card = document.createElement("article");
    card.className = "route-card";
    card.innerHTML = '<span class="mode-tag"></span><button class="save-button" type="button"></button><h3></h3><div class="route-details"><div><small>Typical fare</small><br><strong class="fare"></strong></div><div><small>Approx. time</small><br><strong class="time"></strong></div></div><p class="delay-note"></p>';
    card.querySelector(".mode-tag").textContent = modeNames[route.mode] || route.mode;
    card.querySelector("h3").textContent = route.origin + " → " + route.destination;
    card.querySelector(".fare").textContent = "GHS " + route.fare;
    card.querySelector(".time").textContent = route.travel_time + " min";
    card.querySelector(".delay-note").textContent = route.peak_note || "No delay note yet.";
    const button = card.querySelector(".save-button");
    function update() { const saved = savedIds.has(route.id); button.textContent = saved ? "Saved ✓" : "Save"; button.setAttribute("aria-pressed", String(saved)); }
    update();
    button.addEventListener("click", () => {
      if (savedIds.has(route.id)) savedIds.delete(route.id); else savedIds.add(route.id);
      localStorage.setItem("routewise-saved", JSON.stringify([...savedIds]));
      if (savedOnly) displayRoutes(); else update();
    });
    routeList.appendChild(card);
  });
}
searchForm.addEventListener("submit", event => {
  event.preventDefault();
  const value = id => document.getElementById(id).value.trim().toLowerCase();
  const origin = value("origin"), destination = value("destination"), mode = value("mode"), range = value("fare-range");
  visibleRoutes = allRoutes.filter(r => {
    const f = Number(r.fare);
    return r.origin.toLowerCase().includes(origin) && r.destination.toLowerCase().includes(destination) && (!mode || r.mode === mode) && (!range || (range === "low" && f < 10) || (range === "medium" && f >= 10 && f <= 20) || (range === "high" && f > 20));
  });
  displayRoutes();
});
savedButton.addEventListener("click", () => { savedOnly = !savedOnly; savedButton.textContent = savedOnly ? "Show all routes" : "Show saved routes"; displayRoutes(); });
const routeForm = document.getElementById("route-form");
routeForm.addEventListener("submit", async event => {
  event.preventDefault();
  const value = id => document.getElementById(id).value;
  const route = { origin: value("route-origin"), destination: value("route-destination"), mode: value("route-mode"), fare: Number(value("route-fare")), travelTime: Number(value("route-travel-time")), peakNote: value("route-peak-hour-note") };
  try {
    const response = await fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(route) });
    if (!response.ok) throw new Error("Could not save route");
    routeForm.reset(); await loadRoutes(); alert("Route added successfully!");
  } catch (err) { console.error(err); alert("Could not save route."); }
});
async function loadRoutes() {
  try {
    const response = await fetch(API);
    if (!response.ok) throw new Error("Could not load routes");
    allRoutes = await response.json(); visibleRoutes = [...allRoutes]; displayRoutes();
  } catch (err) { console.error(err); routeList.textContent = "Could not load routes. Please try again."; }
}
loadRoutes();
const menuToggle = document.querySelector(".menu-toggle"), mainNav = document.getElementById("main-nav");
menuToggle.addEventListener("click", () => { const open = mainNav.classList.toggle("open"); menuToggle.setAttribute("aria-expanded", String(open)); menuToggle.textContent = open ? "✕" : "☰"; });
mainNav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => { mainNav.classList.remove("open"); menuToggle.setAttribute("aria-expanded", "false"); menuToggle.textContent = "☰"; }));
