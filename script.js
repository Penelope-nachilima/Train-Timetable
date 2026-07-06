const API_BASE_URL = "http://127.0.0.1:8010";

const elements = {
  apiStatus: document.querySelector("#apiStatus"),
  trainSelect: document.querySelector("#trainSelect"),
  stationSearch: document.querySelector("#stationSearch"),
  refreshButton: document.querySelector("#refreshButton"),
  metricTrain: document.querySelector("#metricTrain"),
  metricType: document.querySelector("#metricType"),
  metricDirection: document.querySelector("#metricDirection"),
  metricStops: document.querySelector("#metricStops"),
  metricDwellStops: document.querySelector("#metricDwellStops"),
  metricSpan: document.querySelector("#metricSpan"),
  detailTrain: document.querySelector("#detailTrain"),
  detailClass: document.querySelector("#detailClass"),
  detailDirection: document.querySelector("#detailDirection"),
  tableTitle: document.querySelector("#tableTitle"),
  tableSubtitle: document.querySelector("#tableSubtitle"),
  lastUpdated: document.querySelector("#lastUpdated"),
  message: document.querySelector("#message"),
  timetableBody: document.querySelector("#timetableBody")
};

let trains = [];
let currentStops = [];

async function requestJson(path) {
  const response = await fetch(`${API_BASE_URL}${path}`);

  if (!response.ok) {
    const body = await response.text();
    throw new Error(body || `Request failed with status ${response.status}`);
  }

  return response.json();
}

function showMessage(text, type = "info") {
  elements.message.hidden = false;
  elements.message.textContent = text;
  elements.message.dataset.type = type;
}

function hideMessage() {
  elements.message.hidden = true;
  elements.message.textContent = "";
}

function setStatus(text, state) {
  elements.apiStatus.textContent = text;
  elements.apiStatus.parentElement.dataset.state = state;
}

function formatCell(value, fallback = "-") {
  return value ?? fallback;
}

function toMinutes(value) {
  if (!value) return null;
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

function scheduledSpan(stops) {
  const firstDeparture = stops.find((stop) => stop.departureTime)?.departureTime;
  const lastArrival = [...stops].reverse().find((stop) => stop.arrivalTime)?.arrivalTime;

  if (!firstDeparture || !lastArrival) {
    return "-";
  }

  let minutes = toMinutes(lastArrival) - toMinutes(firstDeparture);
  if (minutes < 0) minutes += 1440;

  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return `${firstDeparture} to ${lastArrival} (${hours}h ${String(remainder).padStart(2, "0")}m)`;
}

function renderTrainOptions() {
  elements.trainSelect.innerHTML = "";

  for (const train of trains) {
    const option = document.createElement("option");
    option.value = train.trainNumber;
    option.textContent = `${train.trainNumber} - ${train.trainType} ${train.direction}`;
    elements.trainSelect.append(option);
  }
}

function filteredStops() {
  const query = elements.stationSearch.value.trim().toLowerCase();

  if (!query) {
    return currentStops;
  }

  return currentStops.filter((stop) => {
    return stop.stationName.toLowerCase().includes(query)
      || (stop.stationCode ?? "").toLowerCase().includes(query);
  });
}

function renderSummary(train, visibleStops) {
  const longDwellStops = currentStops.filter((stop) => (stop.dwellMinutes ?? 0) > 2).length;

  elements.metricTrain.textContent = train?.trainNumber ?? "-";
  elements.metricType.textContent = train?.trainType ?? "-";
  elements.metricDirection.textContent = train?.direction ?? "-";
  elements.metricStops.textContent = `${visibleStops.length} / ${currentStops.length}`;
  elements.metricDwellStops.textContent = String(longDwellStops);
  elements.metricSpan.textContent = scheduledSpan(currentStops);

  elements.detailTrain.textContent = train?.trainNumber ?? "-";
  elements.detailClass.textContent = train?.trainType ?? "-";
  elements.detailDirection.textContent = train?.direction ?? "-";

  elements.tableTitle.textContent = train
    ? `Train ${train.trainNumber} ${train.trainType ?? ""}`
    : "Select a train";
  elements.tableSubtitle.textContent = train
    ? `${train.direction} service. Search and review timing points from the SQL Server timetable.`
    : "Arrival, departure, dwell, and pass values are read from the database.";
}

function stopDisplay(stop) {
  if (!stop.arrivalTime && stop.departureTime) return { text: "Start", className: "badge start" };
  if (stop.arrivalTime && !stop.departureTime) return { text: "End", className: "badge end" };

  const display = stop.stopDisplay ?? (stop.dwellMinutes == null ? "-" : `${stop.dwellMinutes} min`);
  const className = display === "Pass" ? "badge pass" : display.endsWith("min") ? "badge dwell" : "";

  return { text: display, className };
}

function renderStops(stops) {
  if (!stops.length) {
    elements.timetableBody.innerHTML = `<tr><td colspan="7" class="empty">No matching rows found.</td></tr>`;
    return;
  }

  elements.timetableBody.innerHTML = stops.map((stop) => {
    const display = stopDisplay(stop);

    return `
      <tr>
        <td class="sequence">${stop.sequenceNumber}</td>
        <td><strong>${stop.stationName}</strong></td>
        <td>${formatCell(stop.stationCode)}</td>
        <td class="mono">${formatCell(stop.arrivalTime)}</td>
        <td class="mono">${formatCell(stop.departureTime)}</td>
        <td><span class="${display.className}">${display.text}</span></td>
        <td>${formatCell(stop.notes)}</td>
      </tr>
    `;
  }).join("");
}

function renderCurrentTrain() {
  const train = trains.find((item) => item.trainNumber === elements.trainSelect.value);
  const visibleStops = filteredStops();
  renderSummary(train, visibleStops);
  renderStops(visibleStops);
}

async function loadTimetable(trainNumber) {
  hideMessage();
  elements.timetableBody.innerHTML = `<tr><td colspan="7" class="empty">Loading ${trainNumber}...</td></tr>`;

  currentStops = await requestJson(`/api/timetable/${encodeURIComponent(trainNumber)}`);
  elements.lastUpdated.textContent = `Loaded ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
  renderCurrentTrain();
}

async function loadTrains() {
  try {
    setStatus("Connecting", "loading");
    hideMessage();
    trains = await requestJson("/api/timetable/trains");

    if (!trains.length) {
      throw new Error("The API returned no trains.");
    }

    renderTrainOptions();
    setStatus("API connected", "ok");
    await loadTimetable(trains[0].trainNumber);
  } catch (error) {
    setStatus("API error", "error");
    elements.trainSelect.innerHTML = `<option value="">Could not load trains</option>`;
    elements.timetableBody.innerHTML = `<tr><td colspan="7" class="empty">No timetable loaded.</td></tr>`;
    showMessage(error.message, "error");
  }
}

elements.trainSelect.addEventListener("change", (event) => {
  elements.stationSearch.value = "";

  if (event.target.value) {
    loadTimetable(event.target.value).catch((error) => showMessage(error.message, "error"));
  }
});

elements.stationSearch.addEventListener("input", renderCurrentTrain);
elements.refreshButton.addEventListener("click", loadTrains);

loadTrains();
