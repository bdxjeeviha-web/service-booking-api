// Creative fictional home services dataset (24 records)
// Preserves exact service_id, duration_min, price, and available_slot values from practice-data.csv
const PRACTICE_SERVICES = [
  { service_id: "SERVICE-0001", name: "Deep Home Cleaning", duration_min: 84, price: 306, available_slot: "11:00" },
  { service_id: "SERVICE-0002", name: "Express Clothes Drying", duration_min: 16, price: 374, available_slot: "11:00" },
  { service_id: "SERVICE-0003", name: "Quick Touch-Up Painting", duration_min: 19, price: 375, available_slot: "09:00" },
  { service_id: "SERVICE-0004", name: "Full Room Wall Painting", duration_min: 73, price: 117, available_slot: "15:30" },
  { service_id: "SERVICE-0005", name: "Kitchen Grease Cleaning", duration_min: 29, price: 290, available_slot: "11:00" },
  { service_id: "SERVICE-0006", name: "Sofa Steam Cleaning", duration_min: 51, price: 125, available_slot: "11:00" },
  { service_id: "SERVICE-0007", name: "Balcony Pressure Wash", duration_min: 78, price: 321, available_slot: "11:00" },
  { service_id: "SERVICE-0008", name: "Bathroom Sanitization", duration_min: 61, price: 246, available_slot: "11:00" },
  { service_id: "SERVICE-0009", name: "Exterior Gate Painting", duration_min: 81, price: 101, available_slot: "11:00" },
  { service_id: "SERVICE-0010", name: "Carpet Vacuum & Wash", duration_min: 54, price: 185, available_slot: "15:30" },
  { service_id: "SERVICE-0011", name: "Curtain Steam Drying", duration_min: 22, price: 166, available_slot: "15:30" },
  { service_id: "SERVICE-0012", name: "Glass Window Cleaning", duration_min: 24, price: 400, available_slot: "11:00" },
  { service_id: "SERVICE-0013", name: "Ceiling Texture Painting", duration_min: 85, price: 433, available_slot: "09:00" },
  { service_id: "SERVICE-0014", name: "AC Duct Cleaning", duration_min: 73, price: 132, available_slot: "11:00" },
  { service_id: "SERVICE-0015", name: "Floor Scrubbing & Polish", duration_min: 65, price: 233, available_slot: "09:00" },
  { service_id: "SERVICE-0016", name: "Mattress Dust Removal", duration_min: 41, price: 122, available_slot: "15:30" },
  { service_id: "SERVICE-0017", name: "Wood Door Varnishing", duration_min: 74, price: 138, available_slot: "11:00" },
  { service_id: "SERVICE-0018", name: "Quick Blanket Drying", duration_min: 18, price: 401, available_slot: "15:30" },
  { service_id: "SERVICE-0019", name: "Interior Accent Wall Paint", duration_min: 66, price: 81, available_slot: "15:30" },
  { service_id: "SERVICE-0020", name: "Wardrobe Dusting & Clean", duration_min: 58, price: 174, available_slot: "15:30" },
  { service_id: "SERVICE-0021", name: "Terrace Waterproof Coating", duration_min: 70, price: 342, available_slot: "15:30" },
  { service_id: "SERVICE-0022", name: "Shoe Rack & Entry Cleaning", duration_min: 33, price: 380, available_slot: "11:00" },
  { service_id: "SERVICE-0023", name: "Rapid Shirt Press & Dry", duration_min: 25, price: 281, available_slot: "09:00" },
  { service_id: "SERVICE-0024", name: "Staircase Grill Painting", duration_min: 45, price: 207, available_slot: "15:30" }
];

// In-memory state
let services = [];
let bookings = [];
let selectedServiceId = null;

// DOM elements
const apiStatus = document.getElementById("apiStatus");
const servicesLoader = document.getElementById("servicesLoader");
const servicesGrid = document.getElementById("servicesGrid");
const serviceCount = document.getElementById("serviceCount");
const searchInput = document.getElementById("searchInput");
const slotFilter = document.getElementById("slotFilter");
const reloadServicesBtn = document.getElementById("reloadServicesBtn");

const bookingForm = document.getElementById("bookingForm");
const serviceIdInput = document.getElementById("serviceIdInput");
const serviceNameInput = document.getElementById("serviceNameInput");
const durationInput = document.getElementById("durationInput");
const priceInput = document.getElementById("priceInput");
const slotInput = document.getElementById("slotInput");
const customerNameInput = document.getElementById("customerNameInput");
const attendeesInput = document.getElementById("attendeesInput");
const submitBookingBtn = document.getElementById("submitBookingBtn");
const bookingLoader = document.getElementById("bookingLoader");

const bookingsList = document.getElementById("bookingsList");
const bookingCount = document.getElementById("bookingCount");
const alertBox = document.getElementById("alertBox");
const apiLog = document.getElementById("apiLog");
const clearLogBtn = document.getElementById("clearLogBtn");

// Logging helper
function logApi(message) {
  const time = new Date().toLocaleTimeString();
  const entry = document.createElement("div");
  entry.textContent = `[${time}] ${message}`;
  apiLog.prepend(entry);
}

// Alert helper
function showAlert(message, type = "success") {
  alertBox.textContent = message;
  alertBox.className = `alert ${type}`;
}

function hideAlert() {
  alertBox.className = "alert hidden";
}

// Mock API: GET /api/services with simulated latency
function mockFetchServices() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        status: 200,
        data: PRACTICE_SERVICES.map((item) => ({ ...item }))
      });
    }, 800);
  });
}

// Mock API: POST /api/bookings with simulated latency & validation
function mockCreateBooking(payload) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // Case 2: Empty / Missing required input
      if (!payload.service_id || !payload.customer_name || !payload.available_slot) {
        return reject({
          status: 400,
          message: "Validation Error (400): Missing required fields (service_id, customer_name, or available_slot)."
        });
      }

      // Case 3: Constraint violation (quantity must be between 1 and 3)
      const qty = Number(payload.quantity);
      if (Number.isNaN(qty) || qty < 1 || qty > 3) {
        return reject({
          status: 422,
          message: "Constraint Violation (422): Quantity/Units must be between 1 and 3."
        });
      }

      // Duplicate booking constraint
      const alreadyBooked = bookings.some((b) => b.service_id === payload.service_id);
      if (alreadyBooked) {
        return reject({
          status: 409,
          message: `Conflict (409): ${payload.service_id} is already booked.`
        });
      }

      const bookingRecord = {
        booking_id: `BOOK-${String(bookings.length + 1).padStart(4, "0")}`,
        ...payload,
        quantity: qty,
        total_price: payload.price * qty,
        created_at: new Date().toLocaleTimeString()
      };
      resolve({ status: 201, data: bookingRecord });
    }, 900);
  });
}

// Load services from mock API
async function loadServices() {
  hideAlert();
  servicesGrid.innerHTML = "";
  servicesLoader.classList.remove("hidden");
  reloadServicesBtn.disabled = true;
  apiStatus.textContent = "API: Loading Services...";
  logApi("GET /api/services -> 102 Processing (loading state active)");

  try {
    const res = await mockFetchServices();
    services = res.data;
    apiStatus.textContent = "API: 200 OK";
    logApi(`GET /api/services -> ${res.status} OK (${services.length} records loaded)`);
    renderServices();
  } catch (err) {
    apiStatus.textContent = "API: Error";
    showAlert("Failed to load services from Mock API.", "error");
    logApi(`GET /api/services -> ERROR: ${err.message}`);
  } finally {
    servicesLoader.classList.add("hidden");
    reloadServicesBtn.disabled = false;
  }
}

// Render filtered services
function renderServices() {
  const query = searchInput.value.trim().toLowerCase();
  const slot = slotFilter.value;

  const filtered = services.filter((s) => {
    const matchText =
      s.service_id.toLowerCase().includes(query) ||
      s.name.toLowerCase().includes(query);
    const matchSlot = slot === "ALL" || s.available_slot === slot;
    return matchText && matchSlot;
  });

  serviceCount.textContent = filtered.length;
  servicesGrid.innerHTML = "";

  if (filtered.length === 0) {
    servicesGrid.innerHTML = `<div class="card"><p class="empty-text">No services match your filter.</p></div>`;
    return;
  }

  filtered.forEach((service) => {
    const isBooked = bookings.some((b) => b.service_id === service.service_id);
    const isSelected = selectedServiceId === service.service_id;

    const card = document.createElement("div");
    card.className = `service-card ${isSelected ? "selected" : ""} ${isBooked ? "booked" : ""}`;
    card.innerHTML = `
      <div>
        <div class="service-id">${service.service_id}</div>
        <div class="service-name">${service.name}</div>
        <div class="service-meta">
          <span>Duration: <strong>${service.duration_min} min</strong></span>
          <span>Price: <strong>${service.price}</strong></span>
          <span class="slot-pill">Slot: ${service.available_slot}</span>
        </div>
      </div>
      <button class="btn ${isBooked ? "btn-secondary" : "btn-primary"} full-width" ${isBooked ? "disabled" : ""}>
        ${isBooked ? "Already Booked" : isSelected ? "Selected" : "Book Now"}
      </button>
    `;

    if (!isBooked) {
      card.querySelector("button").addEventListener("click", () => selectService(service));
    }
    servicesGrid.appendChild(card);
  });
}

// Fill booking form with selected service
function selectService(service) {
  selectedServiceId = service.service_id;
  serviceIdInput.value = service.service_id;
  serviceNameInput.value = service.name;
  durationInput.value = service.duration_min;
  priceInput.value = service.price;
  slotInput.value = service.available_slot;
  hideAlert();
  renderServices();
}

// Render confirmed bookings list
function renderBookings() {
  bookingCount.textContent = bookings.length;
  if (bookings.length === 0) {
    bookingsList.innerHTML = `<p class="empty-text">No bookings yet.</p>`;
    return;
  }

  bookingsList.innerHTML = "";
  bookings.forEach((b) => {
    const item = document.createElement("div");
    item.className = "booking-item";
    item.innerHTML = `
      <strong>${b.booking_id}</strong> — ${b.service_id} (${b.name})<br />
      Customer: ${b.customer_name} | Slot: ${b.available_slot}<br />
      Qty: ${b.quantity} | Total Price: ${b.total_price}
    `;
    bookingsList.appendChild(item);
  });
}

// Handle booking form submit
bookingForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideAlert();

  const payload = {
    service_id: serviceIdInput.value.trim(),
    name: serviceNameInput.value.trim(),
    duration_min: Number(durationInput.value),
    price: Number(priceInput.value),
    available_slot: slotInput.value.trim(),
    customer_name: customerNameInput.value.trim(),
    quantity: attendeesInput.value
  };

  submitBookingBtn.disabled = true;
  bookingLoader.classList.remove("hidden");
  apiStatus.textContent = "API: Submitting Booking...";
  logApi(`POST /api/bookings -> payload=${JSON.stringify({ service_id: payload.service_id, customer_name: payload.customer_name, quantity: payload.quantity })}`);

  try {
    const res = await mockCreateBooking(payload);
    bookings.unshift(res.data);
    selectedServiceId = null;
    bookingForm.reset();
    attendeesInput.value = 1;

    apiStatus.textContent = "API: 201 Created";
    showAlert(`Booking confirmed! ID: ${res.data.booking_id} for ${res.data.name}.`, "success");
    logApi(`POST /api/bookings -> ${res.status} Created (${res.data.booking_id} - ${res.data.name})`);

    renderServices();
    renderBookings();
  } catch (err) {
    apiStatus.textContent = `API: ${err.status || "Error"}`;
    showAlert(err.message, "error");
    logApi(`POST /api/bookings -> ${err.status} REJECTED: ${err.message}`);
  } finally {
    submitBookingBtn.disabled = false;
    bookingLoader.classList.add("hidden");
  }
});

// Event listeners
searchInput.addEventListener("input", renderServices);
slotFilter.addEventListener("change", renderServices);
reloadServicesBtn.addEventListener("click", loadServices);
clearLogBtn.addEventListener("click", () => {
  apiLog.innerHTML = "";
});

// Initial load
loadServices();
