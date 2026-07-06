const API_BASE_URL = (() => {
  const host = window.location.hostname || "127.0.0.1";
  const protocol = window.location.protocol === "https:" ? "https:" : "http:";
  return `${protocol}//${host}:8010`;
})();
const CURRENT_RUNNING_TIMES_URL = "data/current-running-times.json";
const COMPLETED_REPORT_KEYS_STORAGE = "zrlCompletedReportKeys";
const operationTrainTabOrder = ["01DN", "21", "23", "25", "02UP", "22", "24", "26"];
const intermediateTrainDefinitions = [
  { trainNumber: "27", trainType: "Goods", direction: "Down", origin: "Ndola", destination: "Batoka", referenceTrainNumber: "21" },
  { trainNumber: "31", trainType: "Goods", direction: "Down", origin: "Ndola", destination: "Mazabuka", referenceTrainNumber: "21" },
  { trainNumber: "35", trainType: "Goods", direction: "Down", origin: "Ndola", destination: "Kapiri Mposhi", referenceTrainNumber: "21" },
  { trainNumber: "71", trainType: "Goods", direction: "Down", origin: "Any Station between LRS & NDR", destination: "Between LRS & NDR", referenceTrainNumber: "21" },
  { trainNumber: "81", trainType: "Goods", direction: "Down", origin: "Lusaka", destination: "Livingstone", referenceTrainNumber: "21" },
  { trainNumber: "59", trainType: "Goods", direction: "Down", origin: "Ndola", destination: "Bwana Mkubwa", referenceTrainNumber: "21" },
  { trainNumber: "28", trainType: "Goods", direction: "Up", origin: "Batoka", destination: "Ndola", referenceTrainNumber: "22" },
  { trainNumber: "32", trainType: "Goods", direction: "Up", origin: "Mazabuka", destination: "Ndola", referenceTrainNumber: "22" },
  { trainNumber: "33", trainType: "Goods", direction: "Down", origin: "Kapiri Mposhi", destination: "Lusaka", referenceTrainNumber: "21" },
  { trainNumber: "34", trainType: "Goods", direction: "Up", origin: "Lusaka", destination: "Kapiri Mposhi", referenceTrainNumber: "22" },
  { trainNumber: "36", trainType: "Goods", direction: "Up", origin: "Kapiri Mposhi", destination: "Ndola", referenceTrainNumber: "22" },
  { trainNumber: "70", trainType: "Goods", direction: "Up", origin: "Any Station between LRS & NDR", destination: "Between LRS & NDR", referenceTrainNumber: "22" },
  { trainNumber: "80", trainType: "Goods", direction: "Up", origin: "Livingstone", destination: "Lusaka", referenceTrainNumber: "22" },
  { trainNumber: "60", trainType: "Goods", direction: "Up", origin: "Bwana Mkubwa", destination: "Ndola", referenceTrainNumber: "22" }
];

const stationKm = new Map([
  ["NKANA-KITWE", 66.014],
  ["MABOTE", 41.621],
  ["KANIKI", 15.061],
  ["NDOLA", 10.402],
  ["BWANA MKUBWA", 8.011],
  ["MUNKULUNGWE", 10.2],
  ["CHIKULULU", 10.02],
  ["CHERA", 10.02],
  ["KAFULAFUTA", 7.563],
  ["MIENGWE", 7.477],
  ["WALAMBA", 13.855],
  ["FILATO", 4.665],
  ["KATANINO", 8.92],
  ["KABAMBA", 5.47],
  ["KASHITU", 8.245],
  ["KAMPOYO", 6.575],
  ["FEBERA", 6.99],
  ["LUKANDA", 7.507],
  ["KAPIRI MPOSHI", 9.688],
  ["SHIPUNGU", 5.895],
  ["KAKULU", 10.11],
  ["LWANSHIMBA", 9.755],
  ["CHIBWE", 7.065],
  ["MULUNGUSHI", 7.24],
  ["CHAKWANKWA", 7.91],
  ["NATUSEKO", 5.948],
  ["KABWE", 7.884],
  ["KANGOMBA", 8.898],
  ["KASAVASA", 7.635],
  ["NYAMA", 5.985],
  ["KALWELWE", 6.46],
  ["CHIKONKOMENE", 10.695],
  ["NANKUNKO", 6.365],
  ["MISWA", 6.09],
  ["CHISAMBA", 15.308],
  ["MUTOYO", 7.942],
  ["KARUBWE", 10.16],
  ["CHIKUMBI", 10.22],
  ["NGWERERE", 9.554],
  ["CHUNGA", 8.486],
  ["LUSAKA", 6.66],
  ["LILAYI", 10.42],
  ["MAPEPI", 9.9],
  ["CHIPONGWE", 9.77],
  ["SHIMABALA", 5.82],
  ["KAFUE", 12.06],
  ["NEGANEGA", 18.45],
  ["LUBOMBO", 17.09],
  ["MAZABUKA", 12.44],
  ["KALEYA", 10.5],
  ["MAGOYE", 14.92],
  ["KAMUZYA", 10.11],
  ["TAMBERO", 8.74],
  ["MONZE", 15.84],
  ["MACHINGA", 8.64],
  ["CHISEKESI", 11],
  ["PEMBA", 16.55],
  ["MUZOKA", 18.87],
  ["BATOKA", 15.11],
  ["SIKALONGO", 16.33],
  ["CHOMA", 14.46],
  ["SIBANYATI", 18.57],
  ["TARA", 15.04],
  ["MUKWELA", 17.6],
  ["KALOMO", 19.28],
  ["CHILESHA", 16.67],
  ["BOWWOOD", 10.13],
  ["MAYOBA", 14.25],
  ["ZIMBA", 14.37],
  ["SIMWAMI", 6.59],
  ["MAKOLI", 15.34],
  ["KABUYU", 10.19],
  ["SENKOBO", 17.421],
  ["NATEBE", 18.419],
  ["LIVINGSTONE", 14.188],
  ["PALMGROVE", 6.422],
  ["VIC'FALLS BRIDGE", 2.48]
]);
const stationRouteOrder = [...stationKm.keys()];

const principalStations = new Set([
  "NKANA-KITWE",
  "NDOLA",
  "KAPIRI MPOSHI",
  "KABWE",
  "LUSAKA",
  "KAFUE",
  "MAZABUKA",
  "MONZE",
  "CHOMA",
  "KALOMO",
  "ZIMBA",
  "LIVINGSTONE"
]);

const fallbackDwellingTimes = [
  { Station: "Choma", Code: "CHA", DwellTime: "1h 30m", Minutes: 90, Table: "Dwell Time" },
  { Station: "Kafue", Code: "KFE", DwellTime: "3h 00m", Minutes: 180, Table: "Dwell Time" },
  { Station: "Kabwe", Code: "KBE", DwellTime: "4h 00m", Minutes: 240, Table: "Dwell Time" }
];

const fallbackTransitTimes = [
  { From: "Livingstone", To: "Choma", Section: "LRS-CHA", TransitTime: "10h 00m", Minutes: 600, Table: "Transit Time" },
  { From: "Choma", To: "Livingstone", Section: "CHA-LRS", TransitTime: "10h 00m", Minutes: 600, Table: "Transit Time" },
  { From: "Choma", To: "Kafue", Section: "CHA-KFE", TransitTime: "11h 00m", Minutes: 660, Table: "Transit Time" },
  { From: "Kafue", To: "Choma", Section: "KFE-CHA", TransitTime: "10h 00m", Minutes: 600, Table: "Transit Time" },
  { From: "Kafue", To: "Kabwe", Section: "KFE-KBE", TransitTime: "11h 00m", Minutes: 660, Table: "Transit Time" },
  { From: "Kabwe", To: "Kafue", Section: "KBE-KFE", TransitTime: "10h 00m", Minutes: 600, Table: "Transit Time" },
  { From: "Kabwe", To: "Ndola", Section: "KBE-NDR", TransitTime: "12h 00m", Minutes: 720, Table: "Transit Time" },
  { From: "Ndola", To: "Kabwe", Section: "NDR-KBE", TransitTime: "11h 00m", Minutes: 660, Table: "Transit Time" },
  { From: "Ndola", To: "Nkana-Kitwe", Section: "NDR-NKA", TransitTime: "2h 24m", Minutes: 144, Table: "Transit Time" }
];

const fallbackDelayReasons = [
  "Blocked by Derailment",
  "Brake Adjustment",
  "Break Test",
  "Cancelled",
  "Connection",
  "Connection & Shunt",
  "Connection / Engine repairs",
  "Connection / Parcel",
  "Crew Availability",
  "Crew Late",
  "Crew Under Rest",
  "Crossing",
  "Delayed due to Broken Rail",
  "Derailment",
  "Documentation",
  "Engine Connection",
  "Engine Repairs",
  "Examination",
  "Examination / Crew Availability",
  "Failure",
  "Intervals",
  "Late Running",
  "Loco Availability",
  "No Fire Extinguisher",
  "Power Failure",
  "Pressure Problem",
  "Putting off Fire",
  "Refuel",
  "Re-Sheeting Wagons",
  "Securing Wagons",
  "Set Back",
  "Shunt",
  "Sun Kink",
  "Traffic Connection",
  "Traffic Ex Repairs",
  "Traffic Not Ready",
  "Train Arrangement",
  "Train parting",
  "Vacuum",
  "Verifying Fuel Level",
  "Wagon Repairs",
  "Yard Congestion"
];

const fallbackCommodities = [
  { CommodityName: "Copper", Category: "Minerals" },
  { CommodityName: "Coal", Category: "Minerals" },
  { CommodityName: "Fuel", Category: "Petroleum" },
  { CommodityName: "Cement", Category: "Construction" },
  { CommodityName: "Maize", Category: "Agriculture" },
  { CommodityName: "Fertilizer", Category: "Agriculture" },
  { CommodityName: "Containers", Category: "Intermodal" },
  { CommodityName: "Empty wagons", Category: "Operations" }
];

const controllerProfiles = [
  { name: "Bernard Shaba", manNumber: "030245" },
  { name: "Derrick Chaiwa", manNumber: "030228" },
  { name: "Isaac Bokola Zulu", manNumber: "030242" },
  { name: "Nambula Mwiya", manNumber: "200800" }
];

const fallbackLocoNumbers = [
  "01-608",
  "01-612",
  "01-703",
  "2601",
  "2206",
  "4726",
  "34-035",
  "4409",
  "BBR002",
  "3007",
  "4571",
  "2604",
  "01-266",
  "34-406",
  "02-308",
  "4346"
];

const fallbackTrains = [
  { trainNumber: "01DN", trainType: "Passenger", direction: "Down", numberOfStops: 0 },
  { trainNumber: "02UP", trainType: "Passenger", direction: "Up", numberOfStops: 0 },
  { trainNumber: "21", trainType: "Mixed", direction: "Down", numberOfStops: 0 },
  { trainNumber: "22", trainType: "Mixed", direction: "Up", numberOfStops: 0 },
  { trainNumber: "23", trainType: "Freight", direction: "Down", numberOfStops: 0 },
  { trainNumber: "24", trainType: "Freight", direction: "Up", numberOfStops: 0 },
  { trainNumber: "25", trainType: "Freight", direction: "Down", numberOfStops: 0 },
  { trainNumber: "26", trainType: "Freight", direction: "Up", numberOfStops: 0 }
];

const planningDwellMinutes = new Map([
  ["CHOMA", 90],
  ["KAFUE", 180],
  ["KABWE", 240]
]);

const planningTransitMinutes = new Map([
  ["LIVINGSTONE|CHOMA", 600],
  ["CHOMA|LIVINGSTONE", 600],
  ["CHOMA|KAFUE", 660],
  ["KAFUE|CHOMA", 600],
  ["KAFUE|KABWE", 660],
  ["KABWE|KAFUE", 600],
  ["KABWE|NDOLA", 720],
  ["NDOLA|KABWE", 660],
  ["NDOLA|NKANA-KITWE", 144],
  ["NKANA-KITWE|NDOLA", 144]
]);

const elements = {
  loginPage: document.querySelector("#loginPage"),
  mainApp: document.querySelector("#mainApp"),
  loginForm: document.querySelector("#loginForm"),
  loginUsername: document.querySelector("#loginUsername"),
  loginPassword: document.querySelector("#loginPassword"),
  loginStatus: document.querySelector("#loginStatus"),

  tabs: document.querySelectorAll(".tab"),
  tabContents: document.querySelectorAll(".tab-content"),

  trainSelect: document.querySelector("#trainSelect"),
  viewSelect: document.querySelector("#viewSelect"),
  stationSearch: document.querySelector("#stationSearch"),
  planningStartTime: document.querySelector("#planningStartTime"),
  calculatePlanBtn: document.querySelector("#calculatePlanBtn"),
  savePlanBtn: document.querySelector("#savePlanBtn"),
  saveExportPlanBtn: document.querySelector("#saveExportPlanBtn"),
  resetBtn: document.querySelector("#resetBtn"),
  metricDirection: document.querySelector("#metricDirection"),
  metricRoute: document.querySelector("#metricRoute"),
  metricStops: document.querySelector("#metricStops"),
  metricSpan: document.querySelector("#metricSpan"),
  tableTitle: document.querySelector("#tableTitle"),
  tableSubtitle: document.querySelector("#tableSubtitle"),
  statusPill: document.querySelector("#statusPill"),
  timetableBody: document.querySelector("#timetableBody"),
  detailTrain: document.querySelector("#detailTrain"),
  detailClass: document.querySelector("#detailClass"),
  detailOrigin: document.querySelector("#detailOrigin"),
  detailDestination: document.querySelector("#detailDestination"),
  timeline: document.querySelector("#timeline"),

  operationsStatus: document.querySelector("#operationsStatus"),
  operationsForm: document.querySelector("#operationsForm"),
  operationDate: document.querySelector("#operationDate"),
  operationLoco: document.querySelector("#operationLoco"),
  operationLoco2: document.querySelector("#operationLoco2"),
  operationTrainNumber: document.querySelector("#operationTrainNumber"),
  operationTrainTabs: document.querySelector("#operationTrainTabs"),
  operationActiveTrain: document.querySelector("#operationActiveTrain"),
  operationActiveDirection: document.querySelector("#operationActiveDirection"),
  operationActiveRoute: document.querySelector("#operationActiveRoute"),
  operationActiveRecords: document.querySelector("#operationActiveRecords"),
  operationConsistLabel: document.querySelector("label[for='operationCommodity']"),
  operationCommodity: document.querySelector("#operationCommodity"),
  commodityOptions: document.querySelector("#commodityOptions"),
  operationStation: document.querySelector("#operationStation"),
  plannedArrivalTime: document.querySelector("#plannedArrivalTime"),
  plannedDepartureTime: document.querySelector("#plannedDepartureTime"),
  actualDepartureTime: document.querySelector("#actualDepartureTime"),
  actualArrivalTime: document.querySelector("#actualArrivalTime"),
  arrivalDelayMinutes: document.querySelector("#arrivalDelayMinutes"),
  departureDelayMinutes: document.querySelector("#departureDelayMinutes"),
  delayMinutes: document.querySelector("#delayMinutes"),
  delayStatus: document.querySelector("#delayStatus"),
  destinationReached: document.querySelector("#destinationReached"),
  delayReason: document.querySelector("#delayReason"),
  controllerName: document.querySelector("#controllerName"),
  operationTrainDriver: document.querySelector("#operationTrainDriver"),
  operationTrainAssistant: document.querySelector("#operationTrainAssistant"),
  operationRemarks: document.querySelector("#operationRemarks"),
  operationsBody: document.querySelector("#operationsBody"),
  plannedLogStatus: document.querySelector("#plannedLogStatus"),
  plannedLogBody: document.querySelector("#plannedLogBody"),
  downloadPlannedLogButton: document.querySelector("#downloadPlannedLogButton"),

  dwellingStatus: document.querySelector("#dwellingStatus"),
  dwellingHead: document.querySelector("#dwellingHead"),
  dwellingBody: document.querySelector("#dwellingBody"),
  transitStatus: document.querySelector("#transitStatus"),
  transitHead: document.querySelector("#transitHead"),
  transitBody: document.querySelector("#transitBody"),
  crewsStatus: document.querySelector("#crewsStatus"),
  crewsBody: document.querySelector("#crewsBody"),
  commoditiesStatus: document.querySelector("#commoditiesStatus"),
  commoditiesHead: document.querySelector("#commoditiesHead"),
  commoditiesBody: document.querySelector("#commoditiesBody"),
  downloadReportsButton: document.querySelector("#downloadReportsButton"),
  reportsStatus: document.querySelector("#reportsStatus"),
  monthendBody: document.querySelector("#monthendBody"),
  reportsBody: document.querySelector("#reportsBody")
};

let trains = [];
let currentTrain = null;
let currentStops = [];
let planningMode = false;
let currentRunningTimes = null;
let dwellingLoaded = false;
let transitLoaded = false;
let operationsLoaded = false;
let plannedLogLoaded = false;
let plannedLogRows = [];
let actualPlanStops = [];
let delayReasonsLoaded = false;
let commoditiesLoaded = false;
let commodityRows = [];
let crewLoaded = false;
let crewRows = [];
let locosLoaded = false;
let locoRows = [];
let reportsLoaded = false;
let reportRows = [];
let dailyOperationReportRows = [];
let savedReportKeys = new Set();
let actualMovementRows = [];
let activeOperationTrainNumber = "";
let activeOperationBaseTrainNumber = "";
let activeOperationExistingTrip = false;
let operationWorkflowState = new Map();

async function requestJson(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, options);

  if (!response.ok) {
    throw new Error(await response.text() || `Request failed with status ${response.status}`);
  }

  return response.json();
}

async function requestLocalJson(path) {
  const response = await fetch(path);

  if (!response.ok) {
    throw new Error(`Could not load ${path}`);
  }

  return response.json();
}

function stationKey(stop) {
  return (stop.stationName || "").toUpperCase().replace(/\s+\(.+\)$/, "");
}

function normaliseStationName(value) {
  return (value || "")
    .toUpperCase()
    .replace(/\s+/g, " ")
    .replace("KAPIRIMPOSHI", "KAPIRI MPOSHI")
    .trim();
}

function stationRouteIndex(stop) {
  const stationName = typeof stop === "string" ? stop : stationKey(stop);
  return stationRouteOrder.indexOf(normaliseStationName(stationName));
}

function formatStation(stop) {
  return stop.stationCode ? `${stop.stationName} (${stop.stationCode})` : stop.stationName;
}

function formatTime(value) {
  return value || "-";
}

function formatMinutes(value) {
  const hours = Math.floor(value / 60);
  const minutes = value % 60;
  if (hours === 0) return `${minutes} min`;
  return `${hours}h ${String(minutes).padStart(2, "0")}m`;
}

function addMinutesToTime(value, minutesToAdd) {
  const total = (minutesFromTime(value) + minutesToAdd) % 1440;
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function sectionDistance(stop) {
  const km = stationKm.get(stationKey(stop));
  return typeof km === "number" ? km : null;
}

function sectionDistanceBetween(previousStop, nextStop) {
  if (!previousStop || !nextStop) {
    return sectionDistance(nextStop);
  }

  const previousIndex = stationRouteIndex(previousStop);
  const nextIndex = stationRouteIndex(nextStop);

  if (previousIndex < 0 || nextIndex < 0 || previousIndex === nextIndex) {
    return sectionDistance(nextStop);
  }

  const fromIndex = Math.min(previousIndex, nextIndex) + 1;
  const toIndex = Math.max(previousIndex, nextIndex);
  let totalKm = 0;

  for (let index = fromIndex; index <= toIndex; index += 1) {
    const stationName = stationRouteOrder[index];
    totalKm += stationKm.get(stationName) || 0;
  }

  return totalKm || sectionDistance(nextStop);
}

function formatKm(stop, previousStop = null) {
  const km = previousStop ? sectionDistanceBetween(previousStop, stop) : sectionDistance(stop);
  return typeof km === "number" ? km.toFixed(3) : "-";
}

function formatHeader(value) {
  return value
    .replace(/_/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatReferenceCell(value) {
  if (value === null || value === undefined || value === "") return "-";
  if (typeof value === "string" && value.includes("T")) {
    const timeMatch = value.match(/T(\d{2}:\d{2})/);
    if (timeMatch) return timeMatch[1];
  }
  return String(value);
}

function renderReferenceTable(rows, headElement, bodyElement) {
  if (!rows.length) {
    headElement.innerHTML = "";
    bodyElement.innerHTML = `<tr><td class="empty">No rows found in this table yet.</td></tr>`;
    return;
  }

  const columns = Object.keys(rows[0]).filter((column) =>
    column.toLowerCase() !== "source"
  );
  headElement.innerHTML = `<tr>${columns.map((column) => `<th>${formatHeader(column)}</th>`).join("")}</tr>`;
  bodyElement.innerHTML = rows.map((row) => `
    <tr>
      ${columns.map((column) => `<td>${formatReferenceCell(row[column])}</td>`).join("")}
    </tr>
  `).join("");
}

function isPassengerTrain(train) {
  return (train?.trainType || "").toLowerCase() === "passenger";
}

function trainDirection(train) {
  return (train?.direction || "").trim().toLowerCase();
}

function isUpTrain(train) {
  return trainDirection(train) === "up";
}

function isDownTrain(train) {
  return trainDirection(train) === "down";
}

function routeEndpointsFor(train) {
  if (train?.origin && train?.destination) {
    return {
      origin: train.origin,
      destination: train.destination
    };
  }

  const northTerminal = isPassengerTrain(train) ? "Nkana-Kitwe" : "Ndola";

  if (isUpTrain(train)) {
    return {
      origin: "Livingstone",
      destination: northTerminal
    };
  }

  return {
    origin: northTerminal,
    destination: "Livingstone"
  };
}

function routeFor(train) {
  if (!train) {
    return { origin: "-", destination: "-", route: "-" };
  }

  const endpoints = routeEndpointsFor(train);

  return {
    ...endpoints,
    route: `${endpoints.origin} to ${endpoints.destination}`
  };
}

function routeStopsForTrain(train, stops) {
  if (!train) {
    return stops;
  }

  const endpoints = routeEndpointsFor(train);
  const originKey = normaliseStationName(endpoints.origin);
  const destinationKey = normaliseStationName(endpoints.destination);
  const originIndex = stops.findIndex((stop) => normaliseStationName(stationKey(stop)) === originKey);
  const destinationIndex = stops.findIndex((stop) => normaliseStationName(stationKey(stop)) === destinationKey);

  if (originIndex < 0 || destinationIndex < 0) {
    return stops;
  }

  const routeSection = stops.slice(
    Math.min(originIndex, destinationIndex),
    Math.max(originIndex, destinationIndex) + 1
  );
  const firstStation = stationKey(routeSection[0]);
  const orderedSection = normaliseStationName(firstStation) === originKey ? routeSection : [...routeSection].reverse();

  if (isPassengerTrain(train)) {
    return orderedSection;
  }

  return orderedSection.filter((stop) => {
    const stopKey = normaliseStationName(stationKey(stop));
    return stop.isGoodsTimingPoint === true
      || stop.isGoodsTimingPoint === 1
      || stopKey === originKey
      || stopKey === destinationKey;
  });
}

function operationStopsForTrain(train, stops) {
  return routeStopsForTrain(train, stops).map((stop, index) => ({
    ...stop,
    sourceSequenceNumber: stop.sequenceNumber,
    sequenceNumber: index + 1
  }));
}

function minutesFromTime(value) {
  if (!value) return null;
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

function elapsedMinutesBetween(startTime, endTime) {
  const start = minutesFromTime(startTime);
  const end = minutesFromTime(endTime);

  if (start === null || end === null) {
    return null;
  }

  let elapsed = end - start;

  if (elapsed < 0) {
    elapsed += 1440;
  }

  return elapsed;
}

function delayMinutesBetween(plannedTime, actualTime) {
  const planned = minutesFromTime(plannedTime);
  const actual = minutesFromTime(actualTime);

  if (planned === null || actual === null) {
    return null;
  }

  let difference = actual - planned;

  if (difference < -720) {
    difference += 1440;
  }

  return difference;
}

function runningMinutesBetweenStations(previousStop, nextStop) {
  return elapsedMinutesBetween(previousStop?.departureTime, nextStop?.arrivalTime);
}

function formatAverageSpeed(distanceKm, runningMinutes) {
  if (!distanceKm || !runningMinutes || runningMinutes <= 0) {
    return "-";
  }

  const speed = distanceKm / (runningMinutes / 60);
  return `${speed.toFixed(speed >= 100 ? 0 : 1)} km/h`;
}

function plannedAverageSpeed(stop) {
  const index = currentStops.findIndex((item) => item.sequenceNumber === stop.sequenceNumber);
  const previousStop = index > 0 ? currentStops[index - 1] : null;

  if (!previousStop) {
    return "-";
  }

  return formatAverageSpeed(
    sectionDistanceBetween(previousStop, stop),
    runningMinutesBetweenStations(previousStop, stop)
  );
}

function plannedTransitTime(stop) {
  const index = currentStops.findIndex((item) => item.sequenceNumber === stop.sequenceNumber);
  const previousStop = index > 0 ? currentStops[index - 1] : null;
  const runningMinutes = runningMinutesBetweenStations(previousStop, stop);

  if (index === 0) {
    return "Start";
  }

  return typeof runningMinutes === "number" ? formatMinutes(runningMinutes) : "-";
}

function plannedLogTransitTime(detail, index, details) {
  if (detail.transitTime) {
    return detail.transitTime;
  }

  if (index === 0) {
    return "Start";
  }

  const previousDetail = details[index - 1];
  const runningMinutes = elapsedMinutesBetween(
    previousDetail?.plannedDepartureTime,
    detail.plannedArrivalTime
  );

  return typeof runningMinutes === "number" ? formatMinutes(runningMinutes) : "-";
}

function plannedLogDetailsForDisplay(row) {
  const details = [...(row.rows || [])];

  if (!details.length) {
    return details;
  }

  const firstStation = stationKey(details[0]);
  const lastStation = stationKey(details[details.length - 1]);
  const direction = (row.direction || "").trim().toLowerCase();

  if (direction === "up" && firstStation !== "LIVINGSTONE" && lastStation === "LIVINGSTONE") {
    return details.reverse();
  }

  if (direction === "down" && firstStation === "LIVINGSTONE") {
    return details.reverse();
  }

  return details;
}

function actualAverageSpeed(row, previousRow) {
  if (!previousRow) {
    return "-";
  }

  const startTime = previousRow?.actualDepartureTime || previousRow?.plannedDepartureTime;
  const endTime = row.actualArrivalTime || row.plannedArrivalTime;
  const previousStop = { stationName: previousRow.stationName };
  const nextStop = { stationName: row.stationName };

  return formatAverageSpeed(
    sectionDistanceBetween(previousStop, nextStop),
    elapsedMinutesBetween(startTime, endTime)
  );
}

function routeAverageSpeed(stations) {
  let totalKm = 0;
  let totalMinutes = 0;

  stations.forEach((row, index) => {
    if (index === 0) return;

    const previousRow = stations[index - 1];
    const distanceKm = sectionDistanceBetween(
      { stationName: previousRow.stationName },
      { stationName: row.stationName }
    );
    const startTime = previousRow?.actualDepartureTime || previousRow?.plannedDepartureTime;
    const endTime = row.actualArrivalTime || row.plannedArrivalTime;
    const runningMinutes = elapsedMinutesBetween(startTime, endTime);

    if (!distanceKm || !runningMinutes || runningMinutes <= 0) {
      return;
    }

    totalKm += distanceKm;
    totalMinutes += runningMinutes;
  });

  return formatAverageSpeed(totalKm, totalMinutes);
}

function delayStatus(minutes) {
  if (!minutes || minutes <= 0) return "On time";
  return "Delayed";
}

function scheduledSpan(stops) {
  const firstDeparture = stops.find((stop) => stop.departureTime)?.departureTime;
  const lastArrival = [...stops].reverse().find((stop) => stop.arrivalTime)?.arrivalTime;

  if (!firstDeparture || !lastArrival) return "-";

  let duration = minutesFromTime(lastArrival) - minutesFromTime(firstDeparture);
  if (duration < 0) duration += 1440;

  const hours = Math.floor(duration / 60);
  const minutes = String(duration % 60).padStart(2, "0");
  return `${firstDeparture} to ${lastArrival} (${hours}h ${minutes}m)`;
}

function dwellMarkup(stop) {
  if (!stop.arrivalTime && stop.departureTime) {
    return `<span class="stop badge-start">Start</span>`;
  }

  if (stop.arrivalTime && !stop.departureTime) {
    return `<span class="stop badge-end">End</span>`;
  }

  if (stop.stopDisplay === "Pass" || (stop.dwellMinutes ?? 0) <= 2) {
    return `<span class="stop">Pass</span>`;
  }

  return formatMinutes(stop.dwellMinutes);
}

function dwellText(stop) {
  if (!stop.arrivalTime && stop.departureTime) return "Start";
  if (stop.arrivalTime && !stop.departureTime) return "End";
  if (stop.stopDisplay === "Pass" || (stop.dwellMinutes ?? 0) <= 2) return "Pass";
  return formatMinutes(stop.dwellMinutes);
}

function noteFor(stop) {
  if (principalStations.has(stationKey(stop))) return "Principal timing point";
  if (stop.stopDisplay === "Pass" || (stop.dwellMinutes ?? 0) <= 2) return "No booked stop";
  return "Booked stop";
}

function visibleStops() {
  const query = elements.stationSearch.value.trim().toLowerCase();

  return currentStops.filter((stop) => {
    const matchesSearch = !query
      || stop.stationName.toLowerCase().includes(query)
      || (stop.stationCode || "").toLowerCase().includes(query);

    return matchesSearch;
  });
}

function planningCodeFor(station) {
  const codes = {
    "NKANA-KITWE": "NKA",
    "NDOLA": "NDR",
    "KABWE": "KBE",
    "KAFUE": "KFE",
    "CHOMA": "CHA",
    "LIVINGSTONE": "LRS"
  };

  return codes[station] || null;
}

function runningRowsForCurrentTrain() {
  if (!currentRunningTimes) return null;
  const trainType = (currentTrain?.trainType || "").toLowerCase();
  return trainType === "passenger"
    ? currentRunningTimes.passenger
    : currentRunningTimes.freight;
}

function buildTransitMap(rows) {
  const map = new Map();

  rows.forEach((row) => {
    if (!row.fromPreviousStation || typeof row.runningMinutesFromPrevious !== "number") return;
    const from = normaliseStationName(row.fromPreviousStation);
    const to = normaliseStationName(row.station);
    map.set(`${from}|${to}`, row.runningMinutesFromPrevious);
    map.set(`${to}|${from}`, row.runningMinutesFromPrevious);
  });

  return map;
}

function routeRowsForCurrentTrain() {
  const rows = runningRowsForCurrentTrain();
  if (!rows?.length) return null;

  const livingstoneIndex = rows.findIndex((row) => normaliseStationName(row.station) === "LIVINGSTONE");
  const northTerminal = isPassengerTrain(currentTrain) ? "NKANA-KITWE" : "NDOLA";
  const northIndex = rows.findIndex((row) => normaliseStationName(row.station) === northTerminal);

  if (livingstoneIndex < 0 || northIndex < 0) return null;

  const mainlineRows = rows.slice(
    Math.min(livingstoneIndex, northIndex),
    Math.max(livingstoneIndex, northIndex) + 1
  );

  return isDownTrain(currentTrain)
    ? [...mainlineRows].reverse()
    : mainlineRows;
}

function buildPlannedStops(startTime) {
  if (currentStops.length) {
    const firstDeparture = currentStops.find((stop) => stop.departureTime)?.departureTime;

    if (firstDeparture) {
      return currentStops.map((stop, index) => {
        const arrivalOffset = elapsedMinutesBetween(firstDeparture, stop.arrivalTime);
        const departureOffset = elapsedMinutesBetween(firstDeparture, stop.departureTime);
        const arrivalTime = arrivalOffset === null ? null : addMinutesToTime(startTime, arrivalOffset);
        const departureTime = departureOffset === null ? null : addMinutesToTime(startTime, departureOffset);

        return {
          ...stop,
          arrivalTime,
          departureTime,
          stopDisplay: index === 0
            ? "Start"
            : index === currentStops.length - 1
              ? "End"
              : stop.stopDisplay,
          notes: index === 0
            ? "Calculated start from entered time"
            : stop.notes
        };
      });
    }
  }

  const mainStations = [
    {
      stationName: "LIVINGSTONE",
      stationCode: "LRS",
      transitMinutesFromPrevious: null,
      dwellMinutes: null
    },
    {
      stationName: "CHOMA",
      stationCode: "CHA",
      transitMinutesFromPrevious: Math.round(7.85 * 60),
      dwellMinutes: 90
    },
    {
      stationName: "KAFUE",
      stationCode: "KFE",
      transitMinutesFromPrevious: Math.round(11.07 * 60),
      dwellMinutes: 180
    },
    {
      stationName: "KABWE",
      stationCode: "KBE",
      transitMinutesFromPrevious: Math.round(10.45 * 60),
      dwellMinutes: 240
    },
    {
      stationName: "NDOLA",
      stationCode: "NDR",
      transitMinutesFromPrevious: Math.round(11.37 * 60),
      dwellMinutes: null
    }
  ];

  const plannedStops = [];
  let previousDeparture = startTime;

  mainStations.forEach((station, index) => {
    if (index === 0) {
      plannedStops.push({
        stationName: station.stationName,
        stationCode: station.stationCode,
        arrivalTime: null,
        departureTime: startTime,
        dwellMinutes: null,
        stopDisplay: "Start",
        notes: "Livingstone departure entered by planner",
        sequenceNumber: index + 1
      });
      return;
    }

    const arrival = addMinutesToTime(previousDeparture, station.transitMinutesFromPrevious);
    const isLast = index === mainStations.length - 1;
    const departure = isLast ? null : addMinutesToTime(arrival, station.dwellMinutes);

    plannedStops.push({
      stationName: station.stationName,
      stationCode: station.stationCode,
      arrivalTime: arrival,
      departureTime: departure,
      dwellMinutes: station.dwellMinutes,
      stopDisplay: isLast ? "End" : `${station.dwellMinutes} min`,
      notes: isLast
        ? `Transit ${formatMinutes(station.transitMinutesFromPrevious)}`
        : `Transit ${formatMinutes(station.transitMinutesFromPrevious)}, dwell ${formatMinutes(station.dwellMinutes)}`,
      sequenceNumber: index + 1
    });

    if (departure) {
      previousDeparture = departure;
    }
  });

  return plannedStops;
}

function renderPlanningFromStartTime() {
  const startTime = elements.planningStartTime.value || "09:00";

  try {
    planningMode = true;
    currentStops = buildPlannedStops(startTime);
    elements.stationSearch.value = "";
    elements.viewSelect.value = "all";
    renderCurrent();
  } catch (error) {
    planningMode = false;
    elements.statusPill.textContent = "Planning error";
    elements.statusPill.dataset.state = "error";
    elements.timetableBody.innerHTML = `<tr><td colspan="8" class="empty">${error.message}</td></tr>`;
  }
}

function renderTrainOptions() {
  const down = trains.filter(isDownTrain);
  const up = trains.filter(isUpTrain);

  const optionHtml = (train) => {
    const route = routeFor(train).route;
    return `<option value="${train.trainNumber}">${train.trainNumber} ${train.trainType} - ${route}</option>`;
  };

  elements.trainSelect.innerHTML = `
    <optgroup label="Main line - Down">
      ${down.map(optionHtml).join("")}
    </optgroup>
    <optgroup label="Main line - Up">
      ${up.map(optionHtml).join("")}
    </optgroup>
  `;

  renderOperationTrainNumberOptions();
  renderOperationTrainTabs();
}

function operationDayPrefix(dateValue = elements.operationDate?.value) {
  const date = dateValue ? new Date(`${dateValue}T00:00:00`) : new Date();
  const day = Number.isNaN(date.getTime()) ? new Date().getDay() : date.getDay();
  return day === 0 ? 1 : day + 1;
}

function operationTrainDigits(trainNumber) {
  return (trainNumber || "").replace(/\D/g, "") || "0";
}

function generatedOperationTrainNumber(baseTrainNumber, dateValue = elements.operationDate?.value) {
  if (baseTrainNumber === "01DN") {
    return "601";
  }

  if (baseTrainNumber === "02UP") {
    return "202";
  }

  return `${operationDayPrefix(dateValue)}${operationTrainDigits(baseTrainNumber)}`;
}

function generatedOperationTrainNumbersForBase(baseTrainNumber) {
  if (baseTrainNumber === "01DN" || baseTrainNumber === "02UP") {
    return [generatedOperationTrainNumber(baseTrainNumber)];
  }

  const digits = operationTrainDigits(baseTrainNumber);
  return [1, 2, 3, 4, 5, 6, 7].map((dayPrefix) => `${dayPrefix}${digits}`);
}

function mainlineOperationTrainNumbers() {
  const available = new Set(trains.map((train) => train.trainNumber));
  const ordered = operationTrainTabOrder.filter((trainNumber) => available.has(trainNumber));
  const remaining = trains
    .map((train) => train.trainNumber)
    .filter((trainNumber) => !ordered.includes(trainNumber));

  return [...ordered, ...remaining];
}

function operationTrainGroups() {
  return [
    {
      label: "Mainline",
      trains: mainlineOperationTrainNumbers().map((trainNumber) => ({ trainNumber }))
    },
    {
      label: "Intermediate",
      trains: intermediateTrainDefinitions
    }
  ];
}

function operationTabTrainNumbers() {
  return operationTrainGroups().flatMap((group) => group.trains.map((train) => train.trainNumber));
}

function operationTrainMeta(baseTrainNumber) {
  const train = trains.find((item) => item.trainNumber === baseTrainNumber);
  const intermediate = intermediateTrainDefinitions.find((item) => item.trainNumber === baseTrainNumber);

  return {
    ...(train || {}),
    ...(intermediate || {}),
    trainNumber: baseTrainNumber,
    trainType: intermediate?.trainType || train?.trainType || "Goods",
    direction: intermediate?.direction || train?.direction || ""
  };
}

function updateConsistFieldForTrain() {
  if (!elements.operationCommodity) return;

  const train = operationTrainMeta(activeOperationBaseTrainNumber);
  const isPassenger = isPassengerTrain(train);

  if (elements.operationConsistLabel) {
    elements.operationConsistLabel.textContent = "Consist";
  }

  if (isPassenger) {
    elements.operationCommodity.placeholder = "e.g. 8 passenger coaches";
    elements.operationCommodity.removeAttribute("list");
    return;
  }

  elements.operationCommodity.placeholder = "Type commodity";
  elements.operationCommodity.setAttribute("list", "commodityOptions");
}

function baseTrainNumberForGenerated(generatedTrainNumber, dateValue = elements.operationDate?.value) {
  return operationTabTrainNumbers().find((baseTrainNumber) =>
    generatedOperationTrainNumber(baseTrainNumber, dateValue) === generatedTrainNumber
    || generatedOperationTrainNumbersForBase(baseTrainNumber).includes(generatedTrainNumber)
  );
}

function movementRowReachedDestination(row, baseTrainNumber) {
  if (!row || !baseTrainNumber) return false;

  const train = operationTrainMeta(baseTrainNumber);
  const destination = normaliseStationName(routeEndpointsFor(train).destination);
  const rowStation = normaliseStationName(row.stationName);

  return Boolean(destination && rowStation === destination);
}

function activeTripForBaseTrain(baseTrainNumber) {
  if (!baseTrainNumber || !actualMovementRows.length) return null;

  const trainNumbers = new Set(generatedOperationTrainNumbersForBase(baseTrainNumber));
  const rowsByTrainNumber = new Map();

  actualMovementRows.forEach((row) => {
    if (!trainNumbers.has(row.trainNumber)) return;

    if (!rowsByTrainNumber.has(row.trainNumber)) {
      rowsByTrainNumber.set(row.trainNumber, []);
    }

    rowsByTrainNumber.get(row.trainNumber).push(row);
  });

  return [...rowsByTrainNumber.entries()]
    .map(([trainNumber, rows]) => {
      const sortedRows = [...rows].sort((left, right) => left.actualMovementId - right.actualMovementId);
      const latestRow = sortedRows.at(-1);
      return {
        trainNumber,
        rows: sortedRows,
        latestRow,
        completed: movementRowReachedDestination(latestRow, baseTrainNumber)
      };
    })
    .filter((trip) => !trip.completed)
    .sort((left, right) => right.latestRow.actualMovementId - left.latestRow.actualMovementId)[0] || null;
}

function activeOperationStateForBase(baseTrainNumber) {
  const activeTrip = activeTripForBaseTrain(baseTrainNumber);

  return {
    trainNumber: activeTrip?.trainNumber || generatedOperationTrainNumber(baseTrainNumber),
    existingTrip: Boolean(activeTrip)
  };
}

function operationTrainNumberForBase(baseTrainNumber) {
  return activeOperationStateForBase(baseTrainNumber).trainNumber;
}

function renderOperationTrainNumberOptions() {
  if (!elements.operationTrainNumber) return;

  elements.operationTrainNumber.innerHTML = `
    <option value="">Select train</option>
    ${operationTrainGroups().map((group) => `
      <optgroup label="${group.label}">
        ${group.trains.map((train) => {
          const meta = operationTrainMeta(train.trainNumber);
          const generatedTrainNumber = generatedOperationTrainNumber(train.trainNumber);
          return `<option value="${generatedTrainNumber}" data-base-train="${train.trainNumber}">
            ${generatedTrainNumber} (${train.trainNumber}) ${meta.trainType} - ${routeFor(meta).route}
          </option>`;
        }).join("")}
      </optgroup>
    `).join("")}
  `;

  const hasActiveOption = [...elements.operationTrainNumber.options]
    .some((option) => option.value === activeOperationTrainNumber);

  if (activeOperationTrainNumber && !hasActiveOption) {
    const baseTrainNumber = activeOperationBaseTrainNumber || baseTrainNumberForGenerated(activeOperationTrainNumber);
    const meta = operationTrainMeta(baseTrainNumber);
    const option = document.createElement("option");
    option.value = activeOperationTrainNumber;
    option.dataset.baseTrain = baseTrainNumber || activeOperationTrainNumber;
    option.textContent = `${activeOperationTrainNumber} (${baseTrainNumber || "active"}) ${meta.trainType || "Train"} - ${routeFor(meta).route}`;
    elements.operationTrainNumber.appendChild(option);
  }
}

function renderOperationTrainTabs() {
  if (!elements.operationTrainTabs) return;

  renderOperationTrainNumberOptions();

  elements.operationTrainTabs.innerHTML = operationTrainGroups().map((group, index) => `
    <div class="operation-train-group ${index === 0 ? "is-mainline" : "is-intermediate"}">
      <span class="operation-train-group-label">${group.label}</span>
      <div class="operation-train-group-tabs">
        ${group.trains.map((train) => {
          const baseTrainNumber = train.trainNumber;
          const meta = operationTrainMeta(baseTrainNumber);
          const isActive = baseTrainNumber === activeOperationBaseTrainNumber;

          return `
            <button
              class="operation-train-tab ${isActive ? "is-active" : ""}"
              type="button"
              data-operation-train="${baseTrainNumber}"
              aria-pressed="${isActive ? "true" : "false"}"
              title="${formatReferenceCell(meta.direction)} train: ${formatReferenceCell(baseTrainNumber)}"
            >
              ${formatReferenceCell(baseTrainNumber)}
            </button>
          `;
        }).join("")}
      </div>
    </div>
  `).join("");

  if (activeOperationTrainNumber) {
    elements.operationTrainNumber.value = activeOperationTrainNumber;
  }

  updateConsistFieldForTrain();
}

function renderSummary(stops) {
  const route = routeFor(currentTrain);

  elements.metricDirection.textContent = currentTrain?.direction || "-";
  elements.metricRoute.textContent = route.route;
  elements.metricStops.textContent = `${stops.length} shown`;
  elements.metricSpan.textContent = scheduledSpan(currentStops);
  elements.tableTitle.textContent = currentTrain
    ? `${planningMode ? "Calculated " : ""}Train ${currentTrain.trainNumber} ${currentTrain.trainType}`
    : "Select a train";
  elements.tableSubtitle.textContent = planningMode
    ? `${route.route}. Times calculated from running hours and dwell standards using start time ${elements.planningStartTime.value || "09:00"}.`
    : `${route.route}. Times shown in 24-hour format.`;
  elements.statusPill.textContent = currentTrain
    ? planningMode ? "Calculated plan" : `${currentTrain.direction} working`
    : "Operational view";
  elements.statusPill.dataset.state = currentTrain ? "ok" : "loading";
  elements.detailTrain.textContent = currentTrain?.trainNumber || "-";
  elements.detailClass.textContent = currentTrain?.trainType || "-";
  elements.detailOrigin.textContent = route.origin;
  elements.detailDestination.textContent = route.destination;
}

function renderRows(stops) {
  if (!stops.length) {
    elements.timetableBody.innerHTML = `<tr><td colspan="8" class="empty">No matching timing points found.</td></tr>`;
    return;
  }

  elements.timetableBody.innerHTML = stops.map((stop, index) => `
    <tr>
      <td class="station">${formatStation(stop)}</td>
      <td class="mono">${formatKm(stop, stops[index - 1])}</td>
      <td class="mono">${plannedTransitTime(stop)}</td>
      <td class="mono">${plannedAverageSpeed(stop)}</td>
      <td class="mono">${formatTime(stop.arrivalTime)}</td>
      <td class="mono">${formatTime(stop.departureTime)}</td>
      <td>${dwellMarkup(stop)}</td>
      <td>${noteFor(stop)}</td>
    </tr>
  `).join("");
}

function buildPlanExcelHtml() {
  const route = routeFor(currentTrain);
  const title = planningMode ? "Calculated Planned Timetable" : "Planned Timetable";
  const generatedDate = todayIsoDate();

  const rows = currentStops.map((stop, index) => `
    <tr>
      <td class="station-cell">${escapeExcelCell(formatStation(stop))}</td>
      <td class="number-cell">${escapeExcelCell(formatKm(stop, currentStops[index - 1]))}</td>
      <td class="number-cell">${escapeExcelCell(plannedTransitTime(stop))}</td>
      <td class="number-cell">${escapeExcelCell(plannedAverageSpeed(stop))}</td>
      <td class="time-cell">${escapeExcelCell(stop.arrivalTime)}</td>
      <td class="time-cell">${escapeExcelCell(stop.departureTime)}</td>
      <td>${escapeExcelCell(dwellText(stop))}</td>
      <td>${escapeExcelCell(noteFor(stop))}</td>
    </tr>
  `).join("");

  return `
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body {
            margin: 0;
            font-family: "Segoe UI", Arial, sans-serif;
            color: #172330;
            background: #ffffff;
          }
          @page {
            margin: 0.35in;
            mso-page-orientation: landscape;
          }
          table {
            width: 100%;
            border-collapse: collapse;
          }
          .cover-subtitle {
            background: #1f6273;
            color: #ffffff;
            font-size: 12px;
            font-weight: 800;
            letter-spacing: 1px;
            text-transform: uppercase;
            padding: 9px 16px;
            border: 1px solid #1f6273;
          }
          .cover-title {
            background: #123747;
            color: #ffffff;
            font-size: 22px;
            font-weight: 800;
            padding: 16px;
            border: 1px solid #123747;
          }
          .cover-meta {
            background: #f4f7f9;
            color: #41586c;
            font-size: 12px;
            padding: 9px 16px;
            border: 1px solid #d9e2ea;
          }
          .summary-labels td {
            background: #f7f9fb;
            color: #667788;
            font-size: 11px;
            font-weight: 800;
            text-transform: uppercase;
            padding: 8px 10px;
            border: 1px solid #d9e2ea;
          }
          .summary-values td {
            background: #ffffff;
            color: #172330;
            font-size: 13px;
            font-weight: 800;
            padding: 10px;
            border: 1px solid #d9e2ea;
          }
          th {
            background: #123747;
            color: #ffffff;
            font-size: 11px;
            font-weight: 800;
            padding: 9px 8px;
            border: 1px solid #123747;
            text-align: left;
          }
          td {
            font-size: 11px;
            padding: 8px;
            border: 1px solid #d9e2ea;
            vertical-align: top;
          }
          .station-cell {
            font-weight: 800;
            color: #123747;
          }
          .time-cell,
          .number-cell {
            text-align: center;
            mso-number-format: "\\@";
          }
          .spacer {
            height: 10px;
            border: 0;
          }
        </style>
      </head>
      <body>
        <table>
          <tr><td class="cover-subtitle" colspan="8">Zambia Railways Limited</td></tr>
          <tr><td class="cover-title" colspan="8">${escapeExcelCell(title)}</td></tr>
          <tr><td class="cover-meta" colspan="8">Generated ${escapeExcelCell(generatedDate)} | ${escapeExcelCell(route.route)} | Source: ZRL Timetable System</td></tr>
          <tr><td class="spacer" colspan="8"></td></tr>
          <tr class="summary-labels">
            <td>Train</td>
            <td>Class</td>
            <td>Direction</td>
            <td colspan="3">Route</td>
            <td>Start Time</td>
            <td>Rows</td>
          </tr>
          <tr class="summary-values">
            <td>${escapeExcelCell(currentTrain?.trainNumber)}</td>
            <td>${escapeExcelCell(currentTrain?.trainType)}</td>
            <td>${escapeExcelCell(currentTrain?.direction)}</td>
            <td colspan="3">${escapeExcelCell(route.route)}</td>
            <td>${escapeExcelCell(planningMode ? elements.planningStartTime.value : "-")}</td>
            <td>${currentStops.length}</td>
          </tr>
          <tr><td class="spacer" colspan="8"></td></tr>
          <tr>
            <th>Station</th>
            <th>Point-to-point km</th>
            <th>Transit</th>
            <th>Avg Speed</th>
            <th>Arrival</th>
            <th>Departure</th>
            <th>Dwell</th>
            <th>Notes</th>
          </tr>
          ${rows}
        </table>
      </body>
    </html>
  `;
}

function currentUserName() {
  try {
    const user = JSON.parse(localStorage.getItem("zrlUser") || "null");
    return user?.username || user?.fullName || null;
  } catch {
    return null;
  }
}

function currentUser() {
  try {
    return JSON.parse(localStorage.getItem("zrlUser") || "null");
  } catch {
    return null;
  }
}

function normalisePersonName(value) {
  return (value || "").toLowerCase().replace(/\s+/g, " ").trim();
}

function controllerForCurrentUser() {
  const user = currentUser();
  if (!user) return null;

  const candidates = [
    user.fullName,
    user.username,
    user.email
  ]
    .filter(Boolean)
    .map(normalisePersonName);

  return controllerProfiles.find((profile) => {
    const profileName = normalisePersonName(profile.name);
    const profileNumber = normalisePersonName(profile.manNumber);
    return candidates.some((candidate) => candidate === profileName || candidate === profileNumber);
  }) || null;
}

function controllerNameForCurrentUser() {
  const user = currentUser();
  const matchedController = controllerForCurrentUser();

  if (matchedController) {
    return matchedController.name;
  }

  return user?.fullName || user?.username || null;
}

function applyLoggedInControllerDefault({ force = false } = {}) {
  const controllerName = controllerNameForCurrentUser();
  if (!controllerName || !elements.controllerName) return;

  const existingOption = [...elements.controllerName.options].some(
    (option) => option.value === controllerName
  );

  if (!existingOption) {
    elements.controllerName.add(new Option(controllerName, controllerName));
  }

  if (force || !elements.controllerName.value) {
    elements.controllerName.value = controllerName;
  }
}

function buildPlanSavePayload() {
  const route = routeFor(currentTrain);

  return {
    trainNumber: currentTrain?.trainNumber || "",
    trainType: currentTrain?.trainType || null,
    direction: currentTrain?.direction || null,
    route: route.route,
    startTime: planningMode ? elements.planningStartTime.value : null,
    isCalculated: planningMode,
    createdBy: currentUserName(),
    rows: currentStops.map((stop, index) => ({
      sequenceNumber: stop.sequenceNumber,
      stationName: stop.stationName,
      stationCode: stop.stationCode || null,
      pointToPointKm: formatKm(stop, currentStops[index - 1]),
      transitTime: plannedTransitTime(stop),
      averageSpeed: plannedAverageSpeed(stop),
      plannedArrivalTime: stop.arrivalTime || null,
      plannedDepartureTime: stop.departureTime || null,
      dwell: dwellText(stop),
      notes: noteFor(stop)
    }))
  };
}

async function savePlannedTimetable() {
  if (!currentStops.length || !currentTrain) {
    elements.statusPill.textContent = "No plan to save";
    elements.statusPill.dataset.state = "error";
    return null;
  }

  elements.statusPill.textContent = "Saving plan";
  elements.statusPill.dataset.state = "loading";

  const result = await requestJson("/api/planned-timetable-runs", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(buildPlanSavePayload())
  });

  plannedLogLoaded = false;
  elements.statusPill.textContent = `Plan saved #${result.planRunId}`;
  elements.statusPill.dataset.state = "ok";
  return result;
}

function exportPlannedTimetable() {
  if (!currentStops.length) {
    elements.statusPill.textContent = "No plan to export";
    elements.statusPill.dataset.state = "error";
    return;
  }

  const trainNumber = currentTrain?.trainNumber || "train";
  const suffix = planningMode ? "calculated" : "planned";
  const workbookHtml = buildPlanExcelHtml();
  const blob = new Blob([workbookHtml], { type: "application/vnd.ms-excel;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `ZRL_${suffix}_timetable_${trainNumber}_${todayIsoDate()}.xls`;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);

  elements.statusPill.textContent = "Plan exported";
  elements.statusPill.dataset.state = "ok";
}

async function saveAndExportPlannedTimetable() {
  const result = await savePlannedTimetable();

  if (!result) {
    return;
  }

  exportPlannedTimetable();
  elements.statusPill.textContent = `Saved #${result.planRunId} & exported`;
  elements.statusPill.dataset.state = "ok";
}

async function savePlannedTimetableAndOpenLog() {
  const result = await savePlannedTimetable();

  if (!result) {
    return;
  }

  await loadPlannedLog(true);
  await switchTab("planned-log");
}

async function saveExportPlannedTimetableAndOpenLog() {
  const result = await savePlannedTimetable();

  if (!result) {
    return;
  }

  exportPlannedTimetable();
  await loadPlannedLog(true);
  await switchTab("planned-log");
  elements.plannedLogStatus.textContent = `Saved #${result.planRunId} & exported`;
  elements.plannedLogStatus.dataset.state = "ok";
}

function renderTimeline() {
  const snapshots = currentStops
    .filter((stop) => principalStations.has(stationKey(stop)) || !stop.arrivalTime || !stop.departureTime)
    .slice(0, 8);

  elements.timeline.innerHTML = snapshots.map((stop) => {
    const time = stop.departureTime || stop.arrivalTime || "Timing point";
    return `
      <div class="timeline-step">
        <span class="dot" aria-hidden="true"></span>
        <div><strong>${formatStation(stop)}</strong><br>${time}</div>
      </div>
    `;
  }).join("");
}

function renderCurrent() {
  const stops = visibleStops();
  renderSummary(stops);
  renderRows(stops);
  renderTimeline();
}

function selectedActualStop() {
  const sequenceNumber = Number(elements.operationStation.value);
  return actualPlanStops.find((stop) => stop.sequenceNumber === sequenceNumber) || null;
}

function activeOperationTrainMeta() {
  const baseTrainNumber = activeOperationBaseTrainNumber
    || baseTrainNumberForGenerated(activeOperationTrainNumber)
    || activeOperationTrainNumber;
  return operationTrainMeta(baseTrainNumber);
}

function isPlannedDestinationStop(stop) {
  if (!stop || !actualPlanStops.length) {
    return false;
  }

  const train = activeOperationTrainMeta();
  const plannedDestination = normaliseStationName(routeEndpointsFor(train).destination);
  const selectedStation = normaliseStationName(stop.stationName);

  if (plannedDestination && selectedStation === plannedDestination) {
    return true;
  }

  const lastStop = actualPlanStops.at(-1);
  return Boolean(lastStop && stop.sequenceNumber === lastStop.sequenceNumber);
}

function selectedStopReachedPlannedDestination() {
  return isPlannedDestinationStop(selectedActualStop());
}

function renderActualStationOptions() {
  if (!actualPlanStops.length) {
    elements.operationStation.innerHTML = `<option value="">Select station</option>`;
    return;
  }

  elements.operationStation.innerHTML = `
    <option value="">Select station</option>
    ${actualPlanStops.map((stop) => `
      <option value="${stop.sequenceNumber}">
        ${stop.stationName}${stop.stationCode ? ` (${stop.stationCode})` : ""}
      </option>
    `).join("")}
  `;
}

function selectFirstActualStationIfEmpty() {
  if (elements.operationStation.value || !actualPlanStops.length) {
    return false;
  }

  elements.operationStation.value = String(actualPlanStops[0].sequenceNumber);
  updateActualPlannedTimes();
  return true;
}

function reasonText(row) {
  return row.reasonName
    || row.ReasonName
    || row.delayReason
    || row.DelayReason
    || row.name
    || row.Name
    || row.reason
    || row.Reason
    || "";
}

function renderDelayReasons(rows) {
  const seen = new Set();
  const reasons = rows
    .map((row) => typeof row === "string" ? row : reasonText(row))
    .map((reason) => reason.trim())
    .filter((reason) => {
      const key = reason.toLowerCase();

      if (!reason || seen.has(key)) {
        return false;
      }

      seen.add(key);
      return true;
    });

  elements.delayReason.innerHTML = `
    <option value="">Select reason</option>
    ${reasons.map((reason) => `<option value="${reason}">${reason}</option>`).join("")}
  `;
}

async function loadDelayReasons() {
  if (delayReasonsLoaded) return;

  try {
    const rows = await requestJson("/api/reference/delay-reasons");
    renderDelayReasons(rows);
  } catch (error) {
    renderDelayReasons(fallbackDelayReasons);
    console.warn(error);
  }

  delayReasonsLoaded = true;
}

function commodityText(row) {
  return row.commodityName
    || row.CommodityName
    || row.commodity
    || row.Commodity
    || row.name
    || row.Name
    || row.description
    || row.Description
    || "";
}

function renderCommodityOptions(rows) {
  const commodities = [...new Set(rows
    .map((row) => typeof row === "string" ? row : commodityText(row))
    .filter((commodity) => commodity && commodity.trim().length > 0)
  )];

  elements.commodityOptions.innerHTML = commodities
    .map((commodity) => `<option value="${commodity}"></option>`)
    .join("");
}

async function loadCommodities() {
  if (commoditiesLoaded) return;

  try {
    commodityRows = await requestJson("/api/reference/commodities");
  } catch (error) {
    commodityRows = fallbackCommodities;
    console.warn(error);
  }

  renderCommodityOptions(commodityRows);
  renderReferenceTable(commodityRows, elements.commoditiesHead, elements.commoditiesBody);
  elements.commoditiesStatus.textContent = `${commodityRows.length} row(s)`;
  elements.commoditiesStatus.dataset.state = "ok";
  commoditiesLoaded = true;
}

function renderLocoOptions(rows) {
  const locoNumbers = [...new Set(rows
    .map((row) => typeof row === "string" ? row : row.locoNumber)
    .filter((locoNumber) => locoNumber && locoNumber.trim().length > 0)
  )];

  elements.operationLoco.innerHTML = `
    <option value="">Select loco</option>
    ${locoNumbers.map((locoNumber) => `<option value="${locoNumber}">${locoNumber}</option>`).join("")}
  `;
}

async function loadLocos() {
  if (locosLoaded) return;

  try {
    locoRows = await requestJson("/api/locos");
  } catch (error) {
    locoRows = fallbackLocoNumbers.map((locoNumber, index) => ({
      locoId: index + 1,
      locoNumber
    }));
    console.warn(error);
  }

  renderLocoOptions(locoRows);
  locosLoaded = true;
}

function formatCrewName(crew) {
  return [crew.firstName, crew.lastName]
    .filter((part) => part && part.trim().length > 0)
    .join(" ");
}

function crewOptionValue(crew) {
  const name = formatCrewName(crew);
  const employeeId = crew.employeeId ? ` (${crew.employeeId})` : "";
  return `${name}${employeeId}`.trim();
}

function renderCrewSelect(selectElement, rows, placeholder) {
  selectElement.innerHTML = `
    <option value="">${placeholder}</option>
    ${rows.map((crew) => {
      const value = crewOptionValue(crew);
      return `<option value="${value}">${value}</option>`;
    }).join("")}
  `;
}

function renderCrewOptions(rows) {
  crewRows = rows;
  const drivers = rows.filter((crew) => (crew.jobTitle || "").toUpperCase().includes("TRAIN DRIVER"));
  const assistants = rows.filter((crew) => (crew.jobTitle || "").toUpperCase().includes("TRAIN ASSISTANT"));

  renderCrewSelect(elements.operationTrainDriver, drivers, "Select driver");
  renderCrewSelect(elements.operationTrainAssistant, assistants, "Select assistant");
}

function renderCrewTable(rows) {
  if (!rows.length) {
    elements.crewsBody.innerHTML = `<tr><td colspan="7" class="empty">No crew records found.</td></tr>`;
    return;
  }

  elements.crewsBody.innerHTML = rows.map((crew) => `
    <tr>
      <td>${formatReferenceCell(crew.employeeId)}</td>
      <td>${formatReferenceCell(crew.firstName)}</td>
      <td>${formatReferenceCell(crew.lastName)}</td>
      <td>${formatReferenceCell(crew.divisionName)}</td>
      <td>${formatReferenceCell(crew.region)}</td>
      <td>${formatReferenceCell(crew.department)}</td>
      <td>${formatReferenceCell(crew.jobTitle)}</td>
    </tr>
  `).join("");
}

async function loadCrew() {
  if (crewLoaded) return;

  try {
    const rows = await requestJson("/api/crew");
    crewRows = rows;
    renderCrewOptions(rows);
    renderCrewTable(rows);
    crewLoaded = true;
  } catch (error) {
    elements.crewsBody.innerHTML = `<tr><td colspan="7" class="empty">Could not load crew from the database.</td></tr>`;
    console.warn(error);
  }
}

async function showCrewTab() {
  elements.crewsStatus.textContent = "Loading";
  elements.crewsStatus.dataset.state = "loading";

  await loadCrew();

  elements.crewsStatus.textContent = `${crewRows.length} crew record(s)`;
  elements.crewsStatus.dataset.state = crewRows.length ? "ok" : "error";
}

function updateActualPlannedTimes() {
  const stop = selectedActualStop();

  elements.plannedArrivalTime.value = stop?.arrivalTime || "";
  elements.plannedDepartureTime.value = stop?.departureTime || "";
  elements.destinationReached.value = selectedStopReachedPlannedDestination() ? "yes" : "no";

  calculateActualDelay();
}

function calculateActualDelay() {
  const arrivalDelay = delayMinutesBetween(
    elements.plannedArrivalTime.value,
    elements.actualArrivalTime.value
  );
  const departureDelay = delayMinutesBetween(
    elements.plannedDepartureTime.value,
    elements.actualDepartureTime.value
  );
  const stationAdjustment = departureDelay ?? arrivalDelay;
  const overallDelay = stationAdjustment === null
    ? null
    : Math.max(currentJourneyOverallDelay() + stationAdjustment, 0);

  elements.arrivalDelayMinutes.value = arrivalDelay === null ? "-" : `${arrivalDelay} min`;
  elements.departureDelayMinutes.value = departureDelay === null ? "-" : `${departureDelay} min`;
  elements.delayMinutes.value = overallDelay === null ? "-" : `${overallDelay} min`;
  elements.delayStatus.value = overallDelay === null ? "-" : delayStatus(overallDelay);
}

function resetActualTimeFields() {
  elements.actualArrivalTime.value = "";
  elements.actualDepartureTime.value = "";
  elements.arrivalDelayMinutes.value = "-";
  elements.departureDelayMinutes.value = "-";
  elements.delayMinutes.value = "-";
  elements.delayStatus.value = "-";
  elements.destinationReached.value = "no";
  elements.delayReason.value = "";
  elements.operationCommodity.value = "";
  elements.operationTrainDriver.value = "";
  elements.operationTrainAssistant.value = "";
  elements.operationRemarks.value = "";
}

function resetActualLogForNextTrain() {
  elements.operationsForm.reset();
  elements.operationDate.value = todayIsoDate();
  applyLoggedInControllerDefault({ force: true });
  actualPlanStops = [];
  renderActualStationOptions();
  updateActualPlannedTimes();
}

function moveToNextActualStation(savedSequenceNumber) {
  const nextStop = actualPlanStops.find((stop) => stop.sequenceNumber > savedSequenceNumber);

  if (!nextStop) {
    return false;
  }

  elements.operationStation.value = String(nextStop.sequenceNumber);
  resetActualTimeFields();
  applyMovementDetailsFromRow(latestActiveOperationRow());
  applyLoggedInControllerDefault({ force: true });
  updateActualPlannedTimes();

  return true;
}

function planStopForMovement(row) {
  if (!row) return null;

  const rowStationCode = normaliseStationName(row.stationCode);
  const rowStationName = normaliseStationName(row.stationName);

  return actualPlanStops.find((stop) => {
    const stopCode = normaliseStationName(stop.stationCode);
    const stopName = normaliseStationName(stop.stationName);
    return (rowStationCode && stopCode === rowStationCode) || stopName === rowStationName;
  }) || null;
}

function latestActiveOperationRow(rows = activeOperationRows()) {
  return [...rows].sort((left, right) => left.actualMovementId - right.actualMovementId).at(-1) || null;
}

function formHasUnsavedActualInput() {
  return [
    elements.actualArrivalTime,
    elements.actualDepartureTime,
    elements.delayReason,
    elements.operationRemarks
  ].some((field) => field?.value);
}

function applyMovementDetailsFromRow(row) {
  if (!row) return;

  if (row.locoNumber) elements.operationLoco.value = row.locoNumber;
  if (row.locoNumber2) elements.operationLoco2.value = row.locoNumber2;
  if (row.commodity) elements.operationCommodity.value = row.commodity;
  if (row.trainDriver) elements.operationTrainDriver.value = row.trainDriver;
  if (row.trainAssistant) elements.operationTrainAssistant.value = row.trainAssistant;
}

function resumeOperationFromSavedRows({ force = false } = {}) {
  if (!actualPlanStops.length) return false;
  if (!force && elements.operationStation.value && formHasUnsavedActualInput()) return false;

  const latestRow = latestActiveOperationRow();
  const latestStop = planStopForMovement(latestRow);

  if (!latestRow || !latestStop) {
    applyLoggedInControllerDefault({ force: true });
    return false;
  }

  const nextStop = actualPlanStops.find((stop) => stop.sequenceNumber > latestStop.sequenceNumber);

  if (!nextStop) {
    applyMovementDetailsFromRow(latestRow);
    applyLoggedInControllerDefault({ force: true });
    return false;
  }

  elements.operationStation.value = String(nextStop.sequenceNumber);
  resetActualTimeFields();
  applyMovementDetailsFromRow(latestRow);
  applyLoggedInControllerDefault({ force: true });
  updateActualPlannedTimes();
  return true;
}

function currentJourneyOverallDelay() {
  const operationDate = elements.operationDate.value;
  const trainNumber = elements.operationTrainNumber.value;
  const previousRows = actualMovementRows
    .filter((row) =>
      row.trainNumber === trainNumber
      && (activeOperationExistingTrip || row.operationDate === operationDate)
    )
    .sort((left, right) => left.actualMovementId - right.actualMovementId);

  return previousRows.at(-1)?.overallDelayMinutes || 0;
}

function operationWorkflowFields() {
  return [
    elements.operationLoco,
    elements.operationLoco2,
    elements.operationCommodity,
    elements.operationStation,
    elements.actualArrivalTime,
    elements.actualDepartureTime,
    elements.arrivalDelayMinutes,
    elements.departureDelayMinutes,
    elements.delayMinutes,
    elements.delayStatus,
    elements.destinationReached,
    elements.delayReason,
    elements.operationTrainDriver,
    elements.operationTrainAssistant,
    elements.operationRemarks
  ];
}

function saveOperationWorkflowState(trainNumber = activeOperationTrainNumber) {
  if (!trainNumber) return;

  const state = {};
  operationWorkflowFields().forEach((field) => {
    if (field) state[field.id] = field.value;
  });

  operationWorkflowState.set(trainNumber, state);
}

function restoreOperationWorkflowState(trainNumber) {
  const state = operationWorkflowState.get(trainNumber);

  operationWorkflowFields().forEach((field) => {
    if (!field) return;
    field.value = state?.[field.id] ?? "";
  });

  if (!state) {
    resetActualTimeFields();
  }

  applyLoggedInControllerDefault({ force: true });
}

async function loadActualPlanForTrain(baseTrainNumber) {
  if (!baseTrainNumber) {
    actualPlanStops = [];
    renderActualStationOptions();
    updateActualPlannedTimes();
    return;
  }

  const train = operationTrainMeta(baseTrainNumber);
  let stops;

  try {
    stops = await requestJson(`/api/timetable/${encodeURIComponent(baseTrainNumber)}`);
  } catch (error) {
    const referenceTrainNumbers = [
      train.referenceTrainNumber,
      isUpTrain(train) ? "02UP" : "01DN"
    ].filter(Boolean);

    for (const referenceTrainNumber of referenceTrainNumbers) {
      try {
        stops = await requestJson(`/api/timetable/${encodeURIComponent(referenceTrainNumber)}`);
        break;
      } catch {
        stops = null;
      }
    }

    if (!stops) {
      throw error;
    }
  }

  actualPlanStops = operationStopsForTrain(train, stops);
  renderActualStationOptions();
  updateActualPlannedTimes();
}

function activeOperationRows(rows = actualMovementRows) {
  return rows.filter((row) =>
    (!activeOperationTrainNumber || row.trainNumber === activeOperationTrainNumber)
    && (
      activeOperationExistingTrip
      || !elements.operationDate.value
      || row.operationDate === elements.operationDate.value
    )
  );
}

function updateOperationTrainContext(rows = activeOperationRows()) {
  const train = operationTrainMeta(activeOperationBaseTrainNumber);
  const route = train ? routeFor(train).route : "-";

  elements.operationActiveTrain.textContent = activeOperationTrainNumber || "-";
  elements.operationActiveDirection.textContent = train?.direction || "-";
  elements.operationActiveRoute.textContent = route;
  elements.operationActiveRecords.textContent = `${rows.length} ${activeOperationExistingTrip ? "trip" : "today"}`;
}

async function selectOperationTrain(baseTrainNumber, { preserveCurrent = true } = {}) {
  if (!baseTrainNumber) return;

  if (!operationsLoaded) {
    await refreshActualMovementRows();
  }

  const resolvedBaseTrainNumber = operationTabTrainNumbers().includes(baseTrainNumber)
    ? baseTrainNumber
    : baseTrainNumberForGenerated(baseTrainNumber);
  const operationState = resolvedBaseTrainNumber
    ? activeOperationStateForBase(resolvedBaseTrainNumber)
    : { trainNumber: baseTrainNumber, existingTrip: false };

  if (
    resolvedBaseTrainNumber === activeOperationBaseTrainNumber
    && operationState.trainNumber === activeOperationTrainNumber
    && operationState.existingTrip === activeOperationExistingTrip
  ) return;

  if (preserveCurrent) {
    saveOperationWorkflowState();
  }

  activeOperationBaseTrainNumber = resolvedBaseTrainNumber || baseTrainNumber;
  activeOperationTrainNumber = operationState.trainNumber;
  activeOperationExistingTrip = operationState.existingTrip;
  renderOperationTrainTabs();

  elements.operationsStatus.textContent = "Loading plan";
  elements.operationsStatus.dataset.state = "loading";

  await loadActualPlanForTrain(activeOperationBaseTrainNumber);
  restoreOperationWorkflowState(activeOperationTrainNumber);
  updateActualPlannedTimes();
  const rows = activeOperationRows();
  const resumed = resumeOperationFromSavedRows();
  if (!resumed) {
    selectFirstActualStationIfEmpty();
  }
  renderOperationsLog(rows);
  updateOperationTrainContext(rows);

  elements.operationsStatus.textContent = "Ready";
  elements.operationsStatus.dataset.state = "ok";
}

function renderOperationsLog(rows) {
  if (!rows.length) {
    const trainLabel = activeOperationTrainNumber ? ` for ${activeOperationTrainNumber}` : "";
    elements.operationsBody.innerHTML = `<tr><td colspan="17" class="empty">No actual timetable log records${trainLabel}.</td></tr>`;
    return;
  }

  elements.operationsBody.innerHTML = rows.map((row) => `
    <tr>
      <td>${formatReferenceCell(row.operationDate)}</td>
      <td>${formatReferenceCell(row.trainNumber)}</td>
      <td>${formatReferenceCell(row.locoNumber)}</td>
      <td>${formatReferenceCell(row.locoNumber2)}</td>
      <td>${formatReferenceCell(row.trainDriver)}</td>
      <td>${formatReferenceCell(row.trainAssistant)}</td>
      <td>${formatReferenceCell(row.commodity)}</td>
      <td>${formatReferenceCell(row.stationName)}</td>
      <td>${formatReferenceCell(row.plannedArrivalTime)}</td>
      <td>${formatReferenceCell(row.actualArrivalTime)}</td>
      <td>${formatReferenceCell(row.plannedDepartureTime)}</td>
      <td>${formatReferenceCell(row.actualDepartureTime)}</td>
      <td>${row.overallDelayMinutes ?? "-"}</td>
      <td>${formatReferenceCell(row.delayStatus)}</td>
      <td>${formatReferenceCell(row.delayReason)}</td>
      <td>${formatReferenceCell(row.controllerName)}</td>
      <td>${formatReferenceCell(row.remarks)}</td>
    </tr>
  `).join("");
}

function reportStatus(delayMinutes) {
  if (!delayMinutes || delayMinutes <= 0) return "On time";
  return "Delayed";
}

function reportKey(operationDate, trainNumber) {
  return `${operationDate}|${trainNumber}`;
}

function completedReportKeys() {
  try {
    return new Set([
      ...savedReportKeys,
      ...JSON.parse(localStorage.getItem(COMPLETED_REPORT_KEYS_STORAGE) || "[]")
    ]);
  } catch {
    return new Set(savedReportKeys);
  }
}

function markCompletedReport(operationDate, trainNumber) {
  const keys = completedReportKeys();
  keys.add(reportKey(operationDate, trainNumber));
  localStorage.setItem(COMPLETED_REPORT_KEYS_STORAGE, JSON.stringify([...keys]));
}

function reportReachedPlannedDestination(report) {
  const baseTrainNumber = baseTrainNumberForGenerated(report.trainNumber, report.operationDate)
    || report.trainNumber;
  const train = operationTrainMeta(baseTrainNumber);

  if (!train?.trainNumber) return false;

  const destination = normaliseStationName(routeEndpointsFor(train).destination);
  const lastStation = normaliseStationName(report.lastStation);
  return lastStation === destination;
}

function completedMovementReports(reports) {
  const keys = completedReportKeys();
  return reports.filter((report) =>
    keys.has(reportKey(report.operationDate, report.trainNumber))
    || reportReachedPlannedDestination(report)
  );
}

function groupReports(rows) {
  const reportsByKey = new Map();

  rows.forEach((row) => {
    const key = `${row.operationDate}|${row.trainNumber}`;

    if (!reportsByKey.has(key)) {
      reportsByKey.set(key, {
        operationDate: row.operationDate,
        trainNumber: row.trainNumber,
        locoNumber: row.locoNumber || "-",
        locoNumber2: row.locoNumber2 || "-",
        commodity: row.commodity || "-",
        trainDriver: row.trainDriver || "-",
        trainAssistant: row.trainAssistant || "-",
        stations: [],
        routeDelay: 0,
        firstDeparture: "-",
        finalArrival: "-",
        controllerName: row.controllerName || "-"
      });
    }

    const report = reportsByKey.get(key);
    report.stations.push(row);
    report.routeDelay = Math.max(report.routeDelay, row.overallDelayMinutes || 0);

    if (row.controllerName) {
      report.controllerName = row.controllerName;
    }

    if (row.locoNumber) {
      report.locoNumber = row.locoNumber;
    }

    if (row.locoNumber2) {
      report.locoNumber2 = row.locoNumber2;
    }

    if (row.commodity) {
      report.commodity = row.commodity;
    }

    if (row.trainDriver) {
      report.trainDriver = row.trainDriver;
    }

    if (row.trainAssistant) {
      report.trainAssistant = row.trainAssistant;
    }

  });

  return [...reportsByKey.values()].map((report) => {
    const orderedStations = [...report.stations].sort((left, right) =>
      left.actualMovementId - right.actualMovementId
    );
    const stationsWithSpeed = orderedStations.map((row, index) => ({
      ...row,
      averageSpeed: actualAverageSpeed(row, orderedStations[index - 1])
    }));
    const firstStation = orderedStations[0]?.stationName || "-";
    const lastStation = orderedStations[orderedStations.length - 1]?.stationName || "-";
    const firstDeparture = orderedStations.find((row) => row.actualDepartureTime)?.actualDepartureTime || "-";
    const finalArrival = [...orderedStations].reverse().find((row) => row.actualArrivalTime)?.actualArrivalTime || "-";

    return {
      ...report,
      stations: stationsWithSpeed,
      route: `${firstStation} to ${lastStation}`,
      lastStation,
      firstDeparture,
      finalArrival,
      averageSpeed: routeAverageSpeed(orderedStations),
      stationsLogged: orderedStations.length
    };
  });
}

function monthLabel(monthKey) {
  const [year, month] = monthKey.split("-");
  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December"
  ];
  return `${monthNames[Number(month) - 1] || monthKey} ${year}`;
}

function mostCommonDelayReason(rows) {
  const counts = new Map();

  rows.forEach((row) => {
    if ((row.overallDelayMinutes || 0) <= 0) return;
    const reason = row.delayReason || "Not specified";
    counts.set(reason, (counts.get(reason) || 0) + 1);
  });

  return [...counts.entries()]
    .sort((left, right) => right[1] - left[1])
    .at(0)?.[0] || "-";
}

function renderMonthendPerformance(reports) {
  const monthKey = todayIsoDate().slice(0, 7);
  const monthReports = reports.filter((report) => (report.operationDate || "").startsWith(monthKey));
  const totalMovements = monthReports.length;

  if (!totalMovements) {
    elements.monthendBody.innerHTML = `<div class="empty">No completed ${monthLabel(monthKey)} movements yet.</div>`;
    return;
  }

  const monthRows = monthReports.flatMap((report) => report.stations);
  const delayedReports = monthReports.filter((report) => report.routeDelay > 0);
  const onTimeReports = totalMovements - delayedReports.length;
  const totalDelay = monthReports.reduce((sum, report) => sum + (report.routeDelay || 0), 0);
  const averageDelay = Math.round(totalDelay / totalMovements);
  const onTimeRate = Math.round((onTimeReports / totalMovements) * 100);
  const worstReport = [...monthReports].sort((left, right) => right.routeDelay - left.routeDelay)[0];

  elements.monthendBody.innerHTML = `
    <div class="performance-card">
      <span>Period</span>
      <strong>${monthLabel(monthKey)}</strong>
    </div>
    <div class="performance-card">
      <span>Movements</span>
      <strong>${totalMovements}</strong>
    </div>
    <div class="performance-card">
      <span>Delayed</span>
      <strong>${delayedReports.length}</strong>
    </div>
    <div class="performance-card">
      <span>On-time rate</span>
      <strong>${onTimeRate}%</strong>
    </div>
    <div class="performance-card">
      <span>Total delay</span>
      <strong>${totalDelay} min</strong>
    </div>
    <div class="performance-card performance-wide">
      <span>Common reason</span>
      <strong>${formatReferenceCell(mostCommonDelayReason(monthRows))}</strong>
    </div>
  `;
}

function renderReports(rows) {
  reportRows = rows;
  const reports = completedMovementReports(groupReports(rows));
  renderMonthendPerformance(reports);

  if (!reports.length) {
    elements.reportsBody.innerHTML = `<div class="empty">No completed movement reports yet. Save the final station with Destination reached set to Yes.</div>`;
    return;
  }

  elements.reportsBody.innerHTML = reports.map((report) => `
    <details class="movement-report">
      <summary class="report-heading">
        <div>
          <span>Completed Movement Report</span>
          <strong>Train ${formatReferenceCell(report.trainNumber)}</strong>
          <small>${formatReferenceCell(report.operationDate)} | Loco ${formatReferenceCell(report.locoNumber)}${report.locoNumber2 && report.locoNumber2 !== "-" ? ` / ${formatReferenceCell(report.locoNumber2)}` : ""} | ${formatReferenceCell(report.route)}</small>
        </div>
        <div class="report-actions">
          <div class="report-status ${report.routeDelay > 0 ? "is-delayed" : "is-ok"}">${reportStatus(report.routeDelay)}</div>
          <span class="report-toggle-label" aria-hidden="true"><span class="report-view-text">View</span><span class="report-hide-text">Hide</span></span>
          <button class="report-export-button" type="button" data-report-export="${encodeURIComponent(reportKey(report.operationDate, report.trainNumber))}">Export</button>
        </div>
      </summary>

      <div class="report-summary">
        <div><span>Consist</span><strong>${formatReferenceCell(report.commodity)}</strong></div>
        <div><span>Train driver</span><strong>${formatReferenceCell(report.trainDriver)}</strong></div>
        <div><span>Train assistant</span><strong>${formatReferenceCell(report.trainAssistant)}</strong></div>
        <div><span>Stations logged</span><strong>${report.stationsLogged}</strong></div>
        <div><span>First departure</span><strong>${formatReferenceCell(report.firstDeparture)}</strong></div>
        <div><span>Final arrival</span><strong>${formatReferenceCell(report.finalArrival)}</strong></div>
        <div><span>Overall delay</span><strong>${report.routeDelay} min</strong></div>
        <div><span>Avg speed</span><strong>${formatReferenceCell(report.averageSpeed)}</strong></div>
        <div><span>Controller</span><strong>${formatReferenceCell(report.controllerName)}</strong></div>
      </div>

      <div class="table-wrap report-table-wrap">
        <table aria-label="Full train movement report">
          <thead>
            <tr>
              <th>Station</th>
              <th>Consist</th>
              <th>Loco</th>
              <th>Loco 2</th>
              <th>Driver</th>
              <th>Assistant</th>
              <th>Planned Arr.</th>
              <th>Actual Arr.</th>
              <th>Avg Speed</th>
              <th>Arr. Delay</th>
              <th>Planned Dep.</th>
              <th>Actual Dep.</th>
              <th>Dep. Delay</th>
              <th>Overall Delay</th>
              <th>Reason</th>
              <th>Remarks</th>
            </tr>
          </thead>
          <tbody>
            ${report.stations.map((row) => `
              <tr>
                <td>${formatReferenceCell(row.stationName)}</td>
                <td>${formatReferenceCell(row.commodity)}</td>
                <td>${formatReferenceCell(row.locoNumber)}</td>
                <td>${formatReferenceCell(row.locoNumber2)}</td>
                <td>${formatReferenceCell(row.trainDriver)}</td>
                <td>${formatReferenceCell(row.trainAssistant)}</td>
                <td>${formatReferenceCell(row.plannedArrivalTime)}</td>
                <td>${formatReferenceCell(row.actualArrivalTime)}</td>
                <td>${formatReferenceCell(row.averageSpeed)}</td>
                <td>${row.arrivalDelayMinutes ?? "-"}</td>
                <td>${formatReferenceCell(row.plannedDepartureTime)}</td>
                <td>${formatReferenceCell(row.actualDepartureTime)}</td>
                <td>${row.departureDelayMinutes ?? "-"}</td>
                <td>${row.overallDelayMinutes ?? "-"}</td>
                <td>${formatReferenceCell(row.delayReason)}</td>
                <td>${formatReferenceCell(row.remarks)}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </details>
  `).join("");
}

async function loadDailyOperationReportRecords() {
  dailyOperationReportRows = await requestJson("/api/daily-operation-reports");
  savedReportKeys = new Set(dailyOperationReportRows.map((row) =>
    reportKey(row.operationDate, row.trainNumber)
  ));
  return dailyOperationReportRows;
}

async function saveDailyOperationReportRecord(operationDate, trainNumber) {
  const report = groupReports(actualMovementRows).find((item) =>
    reportKey(item.operationDate, item.trainNumber) === reportKey(operationDate, trainNumber)
  );

  const result = await requestJson("/api/daily-operation-reports", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      operationDate,
      trainNumber,
      averageSpeed: report?.averageSpeed || null
    })
  });

  savedReportKeys.add(reportKey(operationDate, trainNumber));
  dailyOperationReportRows = dailyOperationReportRows.filter((row) =>
    reportKey(row.operationDate, row.trainNumber) !== reportKey(operationDate, trainNumber)
  );
  dailyOperationReportRows.unshift(result);
  return result;
}

function escapeExcelCell(value) {
  return String(value ?? "-")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function buildExcelWorkbookHtml(reports) {
  const reportSections = reports.map((report) => `
    <table class="report-block">
      <colgroup>
        <col style="width: 190px;">
        <col style="width: 150px;">
        <col style="width: 110px;">
        <col style="width: 110px;">
        <col style="width: 160px;">
        <col style="width: 160px;">
        <col style="width: 120px;">
        <col style="width: 120px;">
        <col style="width: 115px;">
        <col style="width: 115px;">
        <col style="width: 130px;">
        <col style="width: 130px;">
        <col style="width: 125px;">
        <col style="width: 125px;">
        <col style="width: 105px;">
        <col style="width: 180px;">
        <col style="width: 150px;">
        <col style="width: 260px;">
      </colgroup>
      <tr>
        <td class="report-title" colspan="18">Train Movement Report</td>
      </tr>
      <tr>
        <td class="report-subtitle" colspan="18">${escapeExcelCell(report.route)}</td>
      </tr>
      <tr><td class="spacer" colspan="18"></td></tr>
      <tr class="summary-labels">
        <td colspan="2">Train</td>
        <td colspan="2">Loco</td>
        <td colspan="2">Loco 2</td>
        <td colspan="2">Date</td>
        <td colspan="2">Stations Logged</td>
        <td colspan="4">First Departure</td>
        <td colspan="4">Final Arrival</td>
      </tr>
      <tr class="summary-values">
        <td colspan="2">${escapeExcelCell(report.trainNumber)}</td>
        <td colspan="2">${escapeExcelCell(report.locoNumber)}</td>
        <td colspan="2">${escapeExcelCell(report.locoNumber2)}</td>
        <td colspan="2">${escapeExcelCell(report.operationDate)}</td>
        <td colspan="2">${report.stationsLogged}</td>
        <td colspan="4">${escapeExcelCell(report.firstDeparture)}</td>
        <td colspan="4">${escapeExcelCell(report.finalArrival)}</td>
      </tr>
      <tr class="summary-labels">
        <td colspan="3">Overall Delay</td>
        <td colspan="3">Average Speed</td>
        <td colspan="3">Status</td>
        <td colspan="4">Controller</td>
        <td colspan="5">Consist</td>
      </tr>
      <tr class="summary-values">
        <td colspan="3">${report.routeDelay} min</td>
        <td colspan="3">${escapeExcelCell(report.averageSpeed)}</td>
        <td class="${report.routeDelay > 0 ? "status-delayed" : "status-ok"}" colspan="3">${escapeExcelCell(reportStatus(report.routeDelay))}</td>
        <td colspan="4">${escapeExcelCell(report.controllerName)}</td>
        <td colspan="5">${escapeExcelCell(report.commodity)}</td>
      </tr>
      <tr class="summary-labels">
        <td colspan="9">Train Driver</td>
        <td colspan="9">Train Assistant</td>
      </tr>
      <tr class="summary-values">
        <td colspan="9">${escapeExcelCell(report.trainDriver)}</td>
        <td colspan="9">${escapeExcelCell(report.trainAssistant)}</td>
      </tr>
      <tr><td class="spacer" colspan="18"></td></tr>
      <tr class="movement-header">
        <th>Station</th>
        <th>Consist</th>
        <th>Loco</th>
        <th>Loco 2</th>
        <th>Driver</th>
        <th>Assistant</th>
        <th>Planned Arr.</th>
        <th>Actual Arr.</th>
        <th>Avg Speed</th>
        <th>Arr. Delay</th>
        <th>Planned Dep.</th>
        <th>Actual Dep.</th>
        <th>Dep. Delay</th>
        <th>Overall Delay</th>
        <th>Status</th>
        <th>Reason</th>
        <th>Controller</th>
        <th>Remarks</th>
      </tr>
      ${report.stations.map((row) => `
        <tr class="movement-row">
          <td class="station-cell">${escapeExcelCell(row.stationName)}</td>
          <td>${escapeExcelCell(row.commodity)}</td>
          <td>${escapeExcelCell(row.locoNumber)}</td>
          <td>${escapeExcelCell(row.locoNumber2)}</td>
          <td>${escapeExcelCell(row.trainDriver)}</td>
          <td>${escapeExcelCell(row.trainAssistant)}</td>
          <td class="time-cell">${escapeExcelCell(row.plannedArrivalTime)}</td>
          <td class="time-cell">${escapeExcelCell(row.actualArrivalTime)}</td>
          <td class="number-cell">${escapeExcelCell(row.averageSpeed)}</td>
          <td class="number-cell">${escapeExcelCell(row.arrivalDelayMinutes)}</td>
          <td class="time-cell">${escapeExcelCell(row.plannedDepartureTime)}</td>
          <td class="time-cell">${escapeExcelCell(row.actualDepartureTime)}</td>
          <td class="number-cell">${escapeExcelCell(row.departureDelayMinutes)}</td>
          <td class="number-cell">${escapeExcelCell(row.overallDelayMinutes)}</td>
          <td class="${(row.delayStatus || "").toLowerCase() === "delayed" ? "status-delayed" : "status-ok"}">${escapeExcelCell(row.delayStatus)}</td>
          <td>${escapeExcelCell(row.delayReason)}</td>
          <td>${escapeExcelCell(row.controllerName)}</td>
          <td>${escapeExcelCell(row.remarks)}</td>
        </tr>
      `).join("")}
      <tr><td class="section-gap" colspan="18"></td></tr>
    </table>
  `).join("");

  return `
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body {
            margin: 0;
            font-family: "Segoe UI", Arial, sans-serif;
            color: #172330;
            background: #ffffff;
          }
          @page {
            margin: 0.35in;
            mso-page-orientation: landscape;
          }
          table {
            border-collapse: collapse;
            mso-table-lspace: 0pt;
            mso-table-rspace: 0pt;
          }
          .cover {
            width: 100%;
            margin-bottom: 18px;
          }
          .cover-title {
            background: #123747;
            color: #ffffff;
            font-size: 24px;
            font-weight: 800;
            padding: 18px 20px;
            border: 1px solid #123747;
          }
          .cover-subtitle {
            background: #1f6273;
            color: #ffffff;
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 1px;
            text-transform: uppercase;
            padding: 8px 20px;
            border: 1px solid #1f6273;
          }
          .cover-meta {
            background: #f4f7f9;
            color: #41586c;
            font-size: 12px;
            padding: 9px 20px;
            border: 1px solid #d9e2ea;
          }
          .report-block {
            width: 100%;
            margin-bottom: 22px;
            page-break-after: always;
          }
          .report-title {
            background: #e8f0f4;
            color: #123747;
            font-size: 18px;
            font-weight: 800;
            padding: 12px 14px;
            border: 1px solid #9fb3c0;
          }
          .report-subtitle {
            color: #526575;
            font-size: 12px;
            font-weight: 700;
            padding: 9px 14px;
            border: 1px solid #d9e2ea;
          }
          .report-id-label {
            background: #f4f7f9;
            color: #526575;
            font-size: 11px;
            font-weight: 800;
            text-transform: uppercase;
            padding: 9px 10px;
            border: 1px solid #d9e2ea;
          }
          .report-id-value {
            background: #ffffff;
            color: #123747;
            font-size: 13px;
            font-weight: 800;
            padding: 9px 10px;
            border: 1px solid #d9e2ea;
          }
          .summary-labels td {
            background: #f7f9fb;
            color: #667788;
            font-size: 11px;
            font-weight: 800;
            text-transform: uppercase;
            padding: 8px 10px;
            border: 1px solid #d9e2ea;
          }
          .summary-values td {
            background: #ffffff;
            color: #172330;
            font-size: 13px;
            font-weight: 800;
            padding: 10px;
            border: 1px solid #d9e2ea;
          }
          .movement-header th {
            background: #123747;
            color: #ffffff;
            font-size: 11px;
            font-weight: 800;
            padding: 9px 8px;
            border: 1px solid #123747;
            text-align: left;
            white-space: normal;
          }
          .movement-row td {
            background: #ffffff;
            font-size: 11px;
            padding: 8px;
            border: 1px solid #d9e2ea;
            vertical-align: top;
          }
          .movement-row:nth-child(even) td {
            background: #fafcfd;
          }
          .station-cell {
            font-weight: 800;
            color: #123747;
          }
          .time-cell,
          .number-cell {
            text-align: center;
            mso-number-format: "\\@";
          }
          .status-ok {
            background: #e7f5ef !important;
            color: #0f7a56;
            font-weight: 800;
            text-align: center;
          }
          .status-delayed {
            background: #f8ebeb !important;
            color: #b42318;
            font-weight: 800;
            text-align: center;
          }
          .spacer {
            height: 10px;
            border: 0;
          }
          .section-gap {
            height: 18px;
            border: 0;
          }
        </style>
      </head>
      <body>
        <table class="cover">
          <tr><td class="cover-subtitle" colspan="18">Zambia Railways Limited</td></tr>
          <tr><td class="cover-title" colspan="18">Train Movement Reports</td></tr>
          <tr><td class="cover-meta" colspan="18">Generated ${escapeExcelCell(todayIsoDate())} | Report type: Actual movement against planned timetable | Source: ZRL Timetable System</td></tr>
        </table>
        ${reportSections}
      </body>
    </html>
  `;
}

function downloadReportsExcel() {
  const reports = completedMovementReports(groupReports(reportRows));

  if (!reports.length) {
    elements.reportsStatus.textContent = "No report data";
    elements.reportsStatus.dataset.state = "error";
    return;
  }

  const workbookHtml = buildExcelWorkbookHtml(reports);
  const blob = new Blob([workbookHtml], {
    type: "application/vnd.ms-excel;charset=utf-8"
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const date = todayIsoDate();

  link.href = url;
  link.download = `ZRL_Train_Movement_Reports_${date}.xls`;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);

  elements.reportsStatus.textContent = "Excel downloaded";
  elements.reportsStatus.dataset.state = "ok";
}

function downloadSingleReportExcel(encodedReportKey) {
  const key = decodeURIComponent(encodedReportKey);
  const report = completedMovementReports(groupReports(reportRows))
    .find((item) => reportKey(item.operationDate, item.trainNumber) === key);

  if (!report) {
    elements.reportsStatus.textContent = "Report not found";
    elements.reportsStatus.dataset.state = "error";
    return;
  }

  const workbookHtml = buildExcelWorkbookHtml([report]);
  const blob = new Blob([workbookHtml], {
    type: "application/vnd.ms-excel;charset=utf-8"
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `ZRL_Train_${report.trainNumber}_Report_${report.operationDate || todayIsoDate()}.xls`;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);

  elements.reportsStatus.textContent = `Train ${report.trainNumber} exported`;
  elements.reportsStatus.dataset.state = "ok";
}

async function loadReports(force = false) {
  if (reportsLoaded && !force) return;

  elements.reportsStatus.textContent = "Loading";
  elements.reportsStatus.dataset.state = "loading";
  elements.reportsBody.innerHTML = `<div class="empty">Loading reports...</div>`;

  try {
    try {
      await loadDailyOperationReportRecords();
    } catch (reportError) {
      savedReportKeys = new Set();
      dailyOperationReportRows = [];
      console.warn(reportError);
    }
    const rows = await requestJson("/api/actual-movements");
    renderReports(rows);
    elements.reportsStatus.textContent = `${completedMovementReports(groupReports(rows)).length} report(s)`;
    elements.reportsStatus.dataset.state = "ok";
    reportsLoaded = true;
  } catch (error) {
    elements.reportsStatus.textContent = "API error";
    elements.reportsStatus.dataset.state = "error";
    elements.reportsBody.innerHTML = `<div class="empty">Could not load reports.</div>`;
    console.error(error);
  }
}

async function refreshActualMovementRows() {
  actualMovementRows = await requestJson("/api/actual-movements");
  operationsLoaded = true;
  return actualMovementRows;
}

function syncActiveOperationTrip() {
  if (!activeOperationBaseTrainNumber) return;

  const operationState = activeOperationStateForBase(activeOperationBaseTrainNumber);
  activeOperationTrainNumber = operationState.trainNumber;
  activeOperationExistingTrip = operationState.existingTrip;
  elements.operationTrainNumber.value = activeOperationTrainNumber;
}

async function loadOperationsLog(force = false) {
  if (operationsLoaded && !force) return;

  elements.operationsStatus.textContent = "Loading";
  elements.operationsStatus.dataset.state = "loading";
  elements.operationsBody.innerHTML = `<tr><td colspan="17" class="empty">Loading actual timetable log records...</td></tr>`;

  try {
    const rows = await refreshActualMovementRows();
    syncActiveOperationTrip();
    renderOperationTrainTabs();
    const visibleRows = activeOperationRows(rows);
    const resumed = resumeOperationFromSavedRows();
    if (!resumed) {
      selectFirstActualStationIfEmpty();
    }
    renderOperationsLog(visibleRows);
    updateOperationTrainContext(visibleRows);
    elements.operationsStatus.textContent = `${visibleRows.length} ${activeOperationTrainNumber || ""} log record(s)`.trim();
    elements.operationsStatus.dataset.state = "ok";
    operationsLoaded = true;
  } catch (error) {
    elements.operationsStatus.textContent = "API error";
    elements.operationsStatus.dataset.state = "error";
    elements.operationsBody.innerHTML = `<tr><td colspan="17" class="empty">Could not load actual timetable log records.</td></tr>`;
    console.error(error);
  }
}

function renderPlannedLog(rows) {
  if (!rows.length) {
    elements.plannedLogBody.innerHTML = `<tr><td colspan="10" class="empty">No saved planned timetable runs found.</td></tr>`;
    return;
  }

  elements.plannedLogBody.innerHTML = rows.map((row) => {
    const tripRows = plannedLogDetailsForDisplay(row);

    return `
    <tr>
      <td>${formatReferenceCell(row.planRunId)}</td>
      <td>${formatReferenceCell(row.trainNumber)}</td>
      <td>${formatReferenceCell(row.trainType)}</td>
      <td>${formatReferenceCell(row.direction)}</td>
      <td>${formatReferenceCell(row.route)}</td>
      <td>${formatReferenceCell(row.startTime)}</td>
      <td>${row.isCalculated ? "Calculated" : "Saved"}</td>
      <td>${formatReferenceCell(row.rowCount)}</td>
      <td>${formatReferenceCell(row.createdBy)}</td>
      <td>
        <div class="table-actions">
          <span>${formatReferenceCell(row.createdAt)}</span>
          <button class="button compact-button" type="button" data-planned-trip-download="${row.planRunId}">Export Trip</button>
        </div>
      </td>
    </tr>
    <tr>
      <td colspan="10">
        <table class="nested-table" aria-label="Saved planned trip stations">
          <thead>
            <tr>
              <th>Seq</th>
              <th>Station</th>
              <th>Code</th>
              <th>Km</th>
              <th>Transit</th>
              <th>Speed</th>
              <th>Arrival</th>
              <th>Departure</th>
              <th>Dwell</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            ${tripRows.map((detail, index, details) => `
              <tr>
                <td>${formatReferenceCell(detail.sequenceNumber)}</td>
                <td>${formatReferenceCell(detail.stationName)}</td>
                <td>${formatReferenceCell(detail.stationCode)}</td>
                <td>${formatReferenceCell(detail.pointToPointKm)}</td>
                <td>${formatReferenceCell(plannedLogTransitTime(detail, index, details))}</td>
                <td>${formatReferenceCell(detail.averageSpeed)}</td>
                <td>${formatReferenceCell(detail.plannedArrivalTime)}</td>
                <td>${formatReferenceCell(detail.plannedDepartureTime)}</td>
                <td>${formatReferenceCell(detail.dwell)}</td>
                <td>${formatReferenceCell(detail.notes)}</td>
              </tr>
            `).join("") || `<tr><td colspan="10" class="empty">No station rows saved for this trip.</td></tr>`}
          </tbody>
        </table>
      </td>
    </tr>
  `;
  }).join("");
}

function buildPlannedLogExcelHtml(rows) {
  const bodyRows = rows.map((row) => {
    const tripRows = plannedLogDetailsForDisplay(row);

    return `
    <tr class="summary-row">
      <td class="number-cell">${escapeExcelCell(row.planRunId)}</td>
      <td class="station-cell">${escapeExcelCell(row.trainNumber)}</td>
      <td>${escapeExcelCell(row.trainType)}</td>
      <td>${escapeExcelCell(row.direction)}</td>
      <td>${escapeExcelCell(row.route)}</td>
      <td class="time-cell">${escapeExcelCell(row.startTime)}</td>
      <td>${escapeExcelCell(row.isCalculated ? "Calculated" : "Saved")}</td>
      <td class="number-cell">${escapeExcelCell(row.rowCount)}</td>
      <td>${escapeExcelCell(row.createdBy)}</td>
      <td class="time-cell">${escapeExcelCell(row.createdAt)}</td>
    </tr>
    <tr class="detail-header">
      <th>Seq</th>
      <th>Station</th>
      <th>Code</th>
      <th>Km</th>
      <th>Transit</th>
      <th>Speed</th>
      <th>Arrival</th>
      <th>Departure</th>
      <th>Dwell</th>
      <th>Notes</th>
    </tr>
    ${tripRows.map((detail, index, details) => `
      <tr>
        <td class="number-cell">${escapeExcelCell(detail.sequenceNumber)}</td>
        <td class="station-cell">${escapeExcelCell(detail.stationName)}</td>
        <td>${escapeExcelCell(detail.stationCode)}</td>
        <td class="number-cell">${escapeExcelCell(detail.pointToPointKm)}</td>
        <td class="number-cell">${escapeExcelCell(plannedLogTransitTime(detail, index, details))}</td>
        <td class="number-cell">${escapeExcelCell(detail.averageSpeed)}</td>
        <td class="time-cell">${escapeExcelCell(detail.plannedArrivalTime)}</td>
        <td class="time-cell">${escapeExcelCell(detail.plannedDepartureTime)}</td>
        <td>${escapeExcelCell(detail.dwell)}</td>
        <td>${escapeExcelCell(detail.notes)}</td>
      </tr>
    `).join("")}
    <tr><td class="spacer" colspan="10"></td></tr>
  `;
  }).join("");

  return `
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body {
            margin: 0;
            font-family: "Segoe UI", Arial, sans-serif;
            color: #172330;
            background: #ffffff;
          }
          @page {
            margin: 0.35in;
            mso-page-orientation: landscape;
          }
          table {
            width: 100%;
            border-collapse: collapse;
          }
          .cover-subtitle {
            background: #1f6273;
            color: #ffffff;
            font-size: 12px;
            font-weight: 800;
            letter-spacing: 1px;
            text-transform: uppercase;
            padding: 9px 16px;
            border: 1px solid #1f6273;
          }
          .cover-title {
            background: #123747;
            color: #ffffff;
            font-size: 22px;
            font-weight: 800;
            padding: 16px;
            border: 1px solid #123747;
          }
          .cover-meta {
            background: #f4f7f9;
            color: #41586c;
            font-size: 12px;
            padding: 9px 16px;
            border: 1px solid #d9e2ea;
          }
          th {
            background: #123747;
            color: #ffffff;
            font-size: 11px;
            font-weight: 800;
            padding: 9px 8px;
            border: 1px solid #123747;
            text-align: left;
          }
          td {
            font-size: 11px;
            padding: 8px;
            border: 1px solid #d9e2ea;
            vertical-align: top;
          }
          .station-cell {
            font-weight: 800;
            color: #123747;
          }
          .time-cell,
          .number-cell {
            text-align: center;
            mso-number-format: "\\@";
          }
          .spacer {
            height: 10px;
            border: 0;
          }
        </style>
      </head>
      <body>
        <table>
          <tr><td class="cover-subtitle" colspan="10">Zambia Railways Limited</td></tr>
          <tr><td class="cover-title" colspan="10">Planned Log</td></tr>
          <tr><td class="cover-meta" colspan="10">Generated ${escapeExcelCell(todayIsoDate())} | Saved planned timetable runs | Source: ZRL Timetable System</td></tr>
          <tr><td class="spacer" colspan="10"></td></tr>
          <tr>
            <th>Run ID</th>
            <th>Train</th>
            <th>Type</th>
            <th>Direction</th>
            <th>Route</th>
            <th>Start</th>
            <th>Mode</th>
            <th>Rows</th>
            <th>Created By</th>
            <th>Created At</th>
          </tr>
          ${bodyRows}
        </table>
      </body>
    </html>
  `;
}

async function downloadPlannedLogExcel() {
  if (!plannedLogLoaded) {
    await loadPlannedLog(true);
  }

  if (!plannedLogRows.length) {
    elements.plannedLogStatus.textContent = "No planned log data";
    elements.plannedLogStatus.dataset.state = "error";
    return;
  }

  const workbookHtml = buildPlannedLogExcelHtml(plannedLogRows);
  const blob = new Blob([workbookHtml], {
    type: "application/vnd.ms-excel;charset=utf-8"
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `ZRL_Planned_Log_${todayIsoDate()}.xls`;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);

  elements.plannedLogStatus.textContent = "Excel downloaded";
  elements.plannedLogStatus.dataset.state = "ok";
}

async function downloadSinglePlannedTripExcel(planRunId) {
  if (!plannedLogLoaded) {
    await loadPlannedLog(true);
  }

  const trip = plannedLogRows.find((row) => String(row.planRunId) === String(planRunId));

  if (!trip) {
    elements.plannedLogStatus.textContent = "Trip not found";
    elements.plannedLogStatus.dataset.state = "error";
    return;
  }

  const workbookHtml = buildPlannedLogExcelHtml([trip]);
  const blob = new Blob([workbookHtml], {
    type: "application/vnd.ms-excel;charset=utf-8"
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const trainNumber = String(trip.trainNumber || "trip").replace(/[^a-z0-9_-]+/gi, "_");

  link.href = url;
  link.download = `ZRL_Planned_Trip_${trainNumber}_Run_${trip.planRunId}_${todayIsoDate()}.xls`;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);

  elements.plannedLogStatus.textContent = `Trip #${trip.planRunId} downloaded`;
  elements.plannedLogStatus.dataset.state = "ok";
}

async function loadPlannedLog(force = false) {
  if (plannedLogLoaded && !force) return;

  elements.plannedLogStatus.textContent = "Loading";
  elements.plannedLogStatus.dataset.state = "loading";
  elements.plannedLogBody.innerHTML = `<tr><td colspan="10" class="empty">Loading saved planned timetable runs...</td></tr>`;

  try {
    const rows = await requestJson("/api/planned-timetable-runs");
    plannedLogRows = rows;
    renderPlannedLog(rows);
    elements.plannedLogStatus.textContent = `${rows.length} run(s)`;
    elements.plannedLogStatus.dataset.state = "ok";
    plannedLogLoaded = true;
  } catch (error) {
    plannedLogRows = [];
    elements.plannedLogStatus.textContent = "API error";
    elements.plannedLogStatus.dataset.state = "error";
    elements.plannedLogBody.innerHTML = `<tr><td colspan="10" class="empty">Could not load planned log.</td></tr>`;
    console.error(error);
  }
}

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

async function saveOperationsLog(event) {
  event.preventDefault();

  elements.operationsStatus.textContent = "Saving";
  elements.operationsStatus.dataset.state = "loading";

  const stop = selectedActualStop();

  if (!stop) {
    elements.operationsStatus.textContent = "Select station";
    elements.operationsStatus.dataset.state = "error";
    return;
  }

  applyLoggedInControllerDefault({ force: true });
  const isDestination = selectedStopReachedPlannedDestination();

  const payload = {
    operationDate: elements.operationDate.value,
    locoNumber: elements.operationLoco.value || null,
    locoNumber2: elements.operationLoco2.value.trim() || null,
    trainNumber: elements.operationTrainNumber.value,
    commodity: elements.operationCommodity.value || null,
    stationName: stop.stationName,
    stationCode: stop.stationCode || null,
    plannedArrivalTime: elements.plannedArrivalTime.value || null,
    plannedDepartureTime: elements.plannedDepartureTime.value || null,
    actualArrivalTime: elements.actualArrivalTime.value || null,
    actualDepartureTime: elements.actualDepartureTime.value || null,
    delayReason: elements.delayReason.value.trim() || null,
    controllerName: elements.controllerName.value.trim() || null,
    trainDriver: elements.operationTrainDriver.value || null,
    trainAssistant: elements.operationTrainAssistant.value || null,
    remarks: elements.operationRemarks.value.trim() || null,
    destinationReached: isDestination
  };
  payload.averageSpeed = actualAverageSpeed(payload, latestActiveOperationRow());

  try {
    const savedSequenceNumber = stop.sequenceNumber;
    elements.destinationReached.value = isDestination ? "yes" : "no";

    await requestJson("/api/actual-movements", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    elements.operationsStatus.textContent = isDestination ? "Report created" : "Station saved";
    elements.operationsStatus.dataset.state = "ok";

    await loadOperationsLog(true);
    reportsLoaded = false;

    if (isDestination) {
      markCompletedReport(payload.operationDate, payload.trainNumber);
      try {
        await saveDailyOperationReportRecord(payload.operationDate, payload.trainNumber);
      } catch (reportError) {
        elements.operationsStatus.textContent = "Station saved, report not stored";
        elements.operationsStatus.dataset.state = "error";
        console.error(reportError);
      }
      resetActualLogForNextTrain();
      operationWorkflowState.delete(payload.trainNumber);
      await loadReports(true);
      await switchTab("reports");
    } else {
      moveToNextActualStation(savedSequenceNumber);
      saveOperationWorkflowState();
    }
  } catch (error) {
    elements.operationsStatus.textContent = "Save failed";
    elements.operationsStatus.dataset.state = "error";
    console.error(error);
  }
}

async function loadDwellingTimes() {
  if (dwellingLoaded) return;

  elements.dwellingStatus.textContent = "Loading";
  elements.dwellingStatus.dataset.state = "loading";
  elements.dwellingBody.innerHTML = `<tr><td class="empty">Loading dwell time...</td></tr>`;

  let rows;

  try {
    rows = await requestJson("/api/reference/dwelling-times");
  } catch (error) {
    rows = fallbackDwellingTimes;
    console.warn(error);
  }

  renderReferenceTable(rows, elements.dwellingHead, elements.dwellingBody);
  elements.dwellingStatus.textContent = `${rows.length} row(s)`;
  elements.dwellingStatus.dataset.state = "ok";
  dwellingLoaded = true;
}

async function loadTransitTimes() {
  if (transitLoaded) return;

  elements.transitStatus.textContent = "Loading";
  elements.transitStatus.dataset.state = "loading";
  elements.transitBody.innerHTML = `<tr><td class="empty">Loading train transit times...</td></tr>`;

  try {
    const trainRows = await Promise.all(trains.map(async (train) => {
      const stops = routeStopsForTrain(
        train,
        await requestJson(`/api/timetable/${encodeURIComponent(train.trainNumber)}`)
      );

      return stops.slice(1).map((stop, index) => {
        const previousStop = stops[index];

        return {
          Train: train.trainNumber,
          Type: train.trainType,
          Direction: train.direction,
          From: previousStop.stationName,
          To: stop.stationName,
          Departure: previousStop.departureTime || "-",
          Arrival: stop.arrivalTime || "-",
          Transit: plannedLogTransitTime(
            {
              transitTime: null,
              plannedArrivalTime: stop.arrivalTime
            },
            index + 1,
            stops.map((item) => ({
              plannedDepartureTime: item.departureTime,
              plannedArrivalTime: item.arrivalTime
            }))
          )
        };
      });
    }));
    const rows = trainRows.flat();

    renderReferenceTable(rows, elements.transitHead, elements.transitBody);
    elements.transitStatus.textContent = `${rows.length} section(s)`;
    elements.transitStatus.dataset.state = "ok";
  } catch (error) {
    renderReferenceTable(fallbackTransitTimes, elements.transitHead, elements.transitBody);
    elements.transitStatus.textContent = `${fallbackTransitTimes.length} fallback row(s)`;
    elements.transitStatus.dataset.state = "error";
    console.warn(error);
  }

  transitLoaded = true;
}

async function switchTab(tabName) {
  const panelsByTab = {
    master: ["master-controls", "master-summary", "master-panel"],
    operations: ["operations-panel"],
    "planned-log": ["planned-log-panel"],
    crews: ["crews-panel"],
    commodities: ["commodities-panel"],
    dwelling: ["dwelling-panel"],
    transit: ["transit-panel"],
    reports: ["reports-panel"]
  };

  elements.tabs.forEach((tab) => {
    tab.classList.toggle("is-active", tab.dataset.tab === tabName);
  });

  elements.tabContents.forEach((content) => {
    content.classList.toggle("is-active", panelsByTab[tabName].includes(content.id));
  });

  try {
    if (tabName === "master") {
      renderCurrent();
    }

    if (tabName === "operations") {
      await loadOperationsLog();
      await loadCommodities();
      await loadCrew();
    }
    if (tabName === "planned-log") await loadPlannedLog();
    if (tabName === "crews") await showCrewTab();
    if (tabName === "commodities") await loadCommodities();
    if (tabName === "dwelling") await loadDwellingTimes();
    if (tabName === "transit") await loadTransitTimes();
    if (tabName === "reports") await loadReports();

    document.querySelector(".tabs").scrollIntoView({ block: "start" });
  } catch (error) {
    console.error(error);
  }
}

async function loadTimetable(trainNumber) {
  elements.timetableBody.innerHTML = `<tr><td colspan="8" class="empty">Loading ${trainNumber}...</td></tr>`;
  elements.statusPill.textContent = "Loading";
  elements.statusPill.dataset.state = "loading";
  planningMode = false;
  currentTrain = trains.find((train) => train.trainNumber === trainNumber);
  const stops = await requestJson(`/api/timetable/${encodeURIComponent(trainNumber)}`);
  currentStops = routeStopsForTrain(currentTrain, stops);
  renderCurrent();
}

async function start() {
  try {
    currentRunningTimes = await requestLocalJson(CURRENT_RUNNING_TIMES_URL);
    trains = await requestJson("/api/timetable/trains");

    if (!trains.length) {
      throw new Error("The API returned no trains.");
    }

    renderTrainOptions();
    elements.operationDate.value = todayIsoDate();
    await loadDelayReasons();
    await loadCommodities();
    await loadLocos();
    await loadCrew();
    await selectOperationTrain(operationTabTrainNumbers()[0] || trains[0].trainNumber, { preserveCurrent: false });
    await loadTimetable(trains[0].trainNumber);
  } catch (error) {
    if (!currentRunningTimes) {
      currentRunningTimes = await requestLocalJson(CURRENT_RUNNING_TIMES_URL);
    }

    trains = fallbackTrains;
    currentTrain = trains[0];
    currentStops = [];
    renderTrainOptions();
    elements.operationDate.value = todayIsoDate();
    await loadDelayReasons();
    await loadCommodities();
    await loadLocos();
    await loadCrew();
    elements.trainSelect.value = currentTrain.trainNumber;
    activeOperationBaseTrainNumber = operationTabTrainNumbers()[0] || currentTrain.trainNumber;
    activeOperationTrainNumber = generatedOperationTrainNumber(activeOperationBaseTrainNumber);
    elements.operationTrainNumber.value = activeOperationTrainNumber;
    renderOperationTrainTabs();
    actualPlanStops = buildPlannedStops(elements.planningStartTime.value || "09:00");
    renderActualStationOptions();
    updateActualPlannedTimes();
    renderSummary([]);
    elements.statusPill.textContent = "Planning only";
    elements.statusPill.dataset.state = "loading";
    elements.timetableBody.innerHTML = `<tr><td colspan="8" class="empty">API is not connected. Enter a start time and click Calculate to build a planning timetable.</td></tr>`;
    console.error(error);
  }
}

async function login(event) {
  event.preventDefault();

  elements.loginStatus.textContent = "Signing in...";

  try {
    const user = await requestJson("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        username: elements.loginUsername.value.trim(),
        password: elements.loginPassword.value
      })
    });

    localStorage.setItem("zrlUser", JSON.stringify(user));

    elements.loginPage.classList.add("is-hidden");
    elements.mainApp.classList.remove("is-hidden");

    await start();
    applyLoggedInControllerDefault();
  } catch (error) {
    elements.loginStatus.textContent = "Wrong username/password, or API is not running.";
    console.error(error);
  }
}

elements.loginForm.addEventListener("submit", login);
elements.operationsForm.addEventListener("submit", saveOperationsLog);
elements.downloadPlannedLogButton.addEventListener("click", () => {
  downloadPlannedLogExcel().catch((error) => {
    elements.plannedLogStatus.textContent = "Download failed";
    elements.plannedLogStatus.dataset.state = "error";
    console.error(error);
  });
});
elements.plannedLogBody.addEventListener("click", (event) => {
  const button = event.target.closest("[data-planned-trip-download]");

  if (!button) return;

  downloadSinglePlannedTripExcel(button.dataset.plannedTripDownload).catch((error) => {
    elements.plannedLogStatus.textContent = "Trip download failed";
    elements.plannedLogStatus.dataset.state = "error";
    console.error(error);
  });
});
elements.downloadReportsButton.addEventListener("click", downloadReportsExcel);
elements.reportsBody.addEventListener("click", (event) => {
  const button = event.target.closest("[data-report-export]");

  if (!button) return;

  event.preventDefault();
  event.stopPropagation();
  downloadSingleReportExcel(button.dataset.reportExport);
});

elements.operationTrainNumber.addEventListener("change", async (event) => {
  try {
    await selectOperationTrain(event.target.value);
  } catch (error) {
    elements.operationsStatus.textContent = "Plan error";
    elements.operationsStatus.dataset.state = "error";
    console.error(error);
  }
});

elements.operationTrainTabs.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-operation-train]");

  if (!button) return;

  try {
    await selectOperationTrain(button.dataset.operationTrain);
  } catch (error) {
    elements.operationsStatus.textContent = "Plan error";
    elements.operationsStatus.dataset.state = "error";
    console.error(error);
  }
});

elements.operationDate.addEventListener("change", () => {
  saveOperationWorkflowState();
  if (activeOperationBaseTrainNumber) {
    const operationState = activeOperationStateForBase(activeOperationBaseTrainNumber);
    activeOperationTrainNumber = operationState.trainNumber;
    activeOperationExistingTrip = operationState.existingTrip;
    renderOperationTrainTabs();
    restoreOperationWorkflowState(activeOperationTrainNumber);
    renderActualStationOptions();
    updateActualPlannedTimes();
  }
  const rows = activeOperationRows();
  const resumed = resumeOperationFromSavedRows({ force: true });
  if (!resumed) {
    selectFirstActualStationIfEmpty();
  }
  renderOperationsLog(rows);
  updateOperationTrainContext(rows);
});

elements.operationStation.addEventListener("change", updateActualPlannedTimes);
elements.actualArrivalTime.addEventListener("input", calculateActualDelay);
elements.actualDepartureTime.addEventListener("input", calculateActualDelay);

elements.trainSelect.addEventListener("change", async (event) => {
  elements.stationSearch.value = "";
  await loadTimetable(event.target.value);
});

elements.viewSelect.addEventListener("change", renderCurrent);
elements.stationSearch.addEventListener("input", renderCurrent);
elements.calculatePlanBtn.addEventListener("click", renderPlanningFromStartTime);
elements.savePlanBtn.addEventListener("click", () => {
  savePlannedTimetableAndOpenLog().catch((error) => {
    elements.statusPill.textContent = "Save failed";
    elements.statusPill.dataset.state = "error";
    console.error(error);
  });
});
elements.saveExportPlanBtn.addEventListener("click", () => {
  saveExportPlannedTimetableAndOpenLog().catch((error) => {
    elements.statusPill.textContent = "Save/export failed";
    elements.statusPill.dataset.state = "error";
    console.error(error);
  });
});

elements.resetBtn.addEventListener("click", () => {
  planningMode = false;
  elements.viewSelect.value = "all";
  elements.stationSearch.value = "";

  if (currentTrain?.trainNumber) {
    loadTimetable(currentTrain.trainNumber).catch((error) => console.error(error));
  } else {
    renderCurrent();
  }
});

elements.tabs.forEach((tab) => {
  tab.addEventListener("click", () => switchTab(tab.dataset.tab));
});
