const searchForm = document.getElementById("search-form");
const routeList = document.getElementById("route-list");
const savedButton = document.getElementById("show-saved");

let allRoutes = [];
let visibleRoutes = [];
let savedOnly = false;

const savedIds = new Set(
  JSON.parse(localStorage.getItem("routewise-saved") || "[]")
);

const modeNames = {
  "tro-tro": "Tro-tro",
  "shared-taxi": "Shared Taxi",
  "bus": "Bus"
};

function displayRoutes() {
  routeList.replaceChildren();

  const results = visibleRoutes.filter(
    route => !savedOnly || savedIds.has(route.id)
  );

  if (results.length === 0) {
    routeList.textContent = savedOnly
      ? "No saved routes match your selection."
      : "No matching routes found.";
    return;
  }

  results.forEach(route => {
    const card = document.createElement("article");
    card.className = "route-card";

    card.innerHTML = `
      <span class="mode-tag"></span>
      <button class="save-button" type="button"></button>
      <h3></h3>

      <div class="route-details">
        <div>
          <small>Typical fare</small><br>
          <strong class="fare"></strong>
        </div>
        <div>
          <small>Approx. time</small><br>
          <strong class="time"></strong>
        </div>
      </div>

      <p class="delay-note"></p>
    `;

    card.querySelector(".mode-tag").textContent = modeNames[route.mode];
    card.querySelector("h3").textContent =
      `${route.origin} → ${route.destination}`;

    card.querySelector(".fare").textContent = `GHS ${route.fare}`;
    card.querySelector(".time").textContent = `${route.travel_time} min`;
    card.querySelector(".delay-note").textContent =
      route.peak_note || "No delay note yet.";

    const button = card.querySelector(".save-button");

    function updateSaveButton() {
      const saved = savedIds.has(route.id);
      button.textContent = saved ? "Saved ✓" : "Save";
      button.setAttribute("aria-pressed", String(saved));
    }

    updateSaveButton();

    button.addEventListener("click", () => {
      if (savedIds.has(route.id)) {
        savedIds.delete(route.id);
      } else {
        savedIds.add(route.id);
      }

      localStorage.setItem(
        "routewise-saved",
        JSON.stringify([...savedIds])
      );

      if (savedOnly) displayRoutes();
      else updateSaveButton();
    });

    routeList.appendChild(card);
  });
}

searchForm.addEventListener("submit", event => {
  event.preventDefault();

  const origin = document.getElementById("origin").value.trim().toLowerCase();
  const destination = document.getElementById("destination").value.trim().toLowerCase();
  const mode = document.getElementById("mode").value;
  const fareRange = document.getElementById("fare-range").value;

  visibleRoutes = allRoutes.filter(route => {
    const fare = Number(route.fare);

    const matchesFare =
      !fareRange ||
      (fareRange === "low" && fare < 10) ||
      (fareRange === "medium" && fare >= 10 && fare <= 20) ||
      (fareRange === "high" && fare > 20);

    return (
      route.origin.toLowerCase().includes(origin) &&
      route.destination.toLowerCase().includes(destination) &&
      (!mode || route.mode === mode) &&
      matchesFare
    );
  });

  displayRoutes();
});

savedButton.addEventListener("click", () => {
  savedOnly = !savedOnly;
  savedButton.textContent = savedOnly ? "Show all routes" : "Show saved routes";
  displayRoutes();
});

const routeForm = document.getElementById("route-form");

routeForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const route = {
    origin: document.getElementById("route-origin").value,
    destination: document.getElementById("route-destination").value,
    mode: document.getElementById("route-mode").value,
    fare: Number(document.getElementById("route-fare").value),
    travelTime: Number(document.getElementById("route-travel-time").value),
    peakNote: document.getElementById("route-peak-hour-note").value
  };

  try {
    const response = await fetch("http://localhost:3000/api/routes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(route)
    });

    if (!response.ok) throw new Error("Could not save route");

    alert("Route added successfully!");
    routeForm.reset();
    await loadRoutes();
  } catch (err) {
    console.error(err.message);
    alert("Could not save route.");
  }
});

async function loadRoutes() {
  try {
    const response = await fetch("http://localhost:3000/api/routes");

    if (!response.ok) throw new Error("Could not load routes");

    allRoutes = await response.json();
    visibleRoutes = [...allRoutes];

    displayRoutes();
    } catch (err) {
    console.error(err.message);
  }
}

loadRoutes();

const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.getElementById("main-nav");

menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");

  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.textContent = isOpen ? "✕" : "☰";
});

mainNav.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.textContent = "☰";
  });
});