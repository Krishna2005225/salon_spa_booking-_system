/* ============================================================
   Salon & Spa Booking System - Frontend JavaScript
   Handles Fetch API calls, DOM manipulation, auth, dashboards.
   ============================================================ */

const API = ""; // same origin

/* ---------- Toast ---------- */
function showToast(message, type = "success") {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.className = "toast show toast--" + type;
  setTimeout(() => (toast.className = "toast"), 3200);
}

/* ---------- Auth helpers ---------- */
function saveCustomer(customer) {
  localStorage.setItem("customer", JSON.stringify(customer));
}
function getCustomer() {
  return JSON.parse(localStorage.getItem("customer") || "null");
}
function clearCustomer() {
  localStorage.removeItem("customer");
}
function saveAdmin(admin) {
  localStorage.setItem("admin", JSON.stringify(admin));
}
function getAdmin() {
  return JSON.parse(localStorage.getItem("admin") || "null");
}
function clearAdmin() {
  localStorage.removeItem("admin");
}

function requireCustomer() {
  if (!getCustomer()) {
    showToast("Please login first", "error");
    setTimeout(() => (window.location.href = "login.html"), 1000);
    return false;
  }
  return true;
}

function requireAdmin() {
  if (!getAdmin()) {
    showToast("Please login as admin", "error");
    setTimeout(() => (window.location.href = "login.html"), 1000);
    return false;
  }
  return true;
}

/* ---------- Navbar scroll ---------- */
function initNavbar() {
  const navbar = document.querySelector(".navbar");
  if (!navbar) return;
  window.addEventListener("scroll", () => {
    navbar.classList.toggle("scrolled", window.scrollY > 30);
  });
  const toggle = document.querySelector(".navbar__toggle");
  const links = document.querySelector(".navbar__links");
  if (toggle && links) {
    toggle.addEventListener("click", () => links.classList.toggle("open"));
  }
}

/* ---------- Reveal on scroll ---------- */
function initReveal() {
  const els = document.querySelectorAll(".reveal");
  if (!els.length) return;
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          obs.unobserve(e.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  els.forEach((el) => obs.observe(el));
}

/* ---------- Fetch wrapper ---------- */
async function api(url, options = {}) {
  try {
    const res = await fetch(API + url, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Request failed");
    }
    return data;
  } catch (err) {
    showToast(err.message, "error");
    throw err;
  }
}

/* ============================================================
   Home Page
   ============================================================ */
async function loadFeaturedServices() {
  const wrap = document.getElementById("featured-services");
  if (!wrap) return;
  try {
    const services = await api("/api/services/");
    const featured = services.slice(0, 6);
    wrap.innerHTML = featured
      .map(
        (s) => `
      <div class="service-card reveal">
        <div class="service-card__media">
          <img src="${serviceImage(s.service_name)}" alt="${s.service_name}" loading="lazy" />
          <span class="service-card__badge">${s.category}</span>
        </div>
        <div class="service-card__body">
          <h3 class="service-card__title">${s.service_name}</h3>
          <p class="service-card__desc">${s.description}</p>
          <div class="service-card__meta">
            <span class="service-card__price">₹${s.price}</span>
            <span class="service-card__duration">${s.duration} min</span>
          </div>
          <button class="btn btn--primary btn--block btn--sm" onclick="goToBooking('${s.service_name}')">Book Now</button>
        </div>
      </div>`
      )
      .join("");
    initReveal();
  } catch (e) {
    wrap.innerHTML = '<p class="empty-state">Unable to load services.</p>';
  }
}

async function loadPopularStylists() {
  const wrap = document.getElementById("popular-stylists");
  if (!wrap) return;
  try {
    const stylists = await api("/api/stylists/");
    const popular = stylists.slice(0, 4);
    wrap.innerHTML = popular
      .map(
        (s) => `
      <div class="stylist-card reveal">
        <div class="stylist-card__media">
          <img src="${stylistImage(s.stylist_name)}" alt="${s.stylist_name}" loading="lazy" />
        </div>
        <div class="stylist-card__body">
          <h3 class="stylist-card__name">${s.stylist_name}</h3>
          <p class="stylist-card__spec">${s.specialization}</p>
          <div class="stylist-card__info">
            <span>${s.experience} yrs exp</span>
          </div>
          <span class="stylist-card__status ${statusClass(s.availability)}">${s.availability}</span>
        </div>
      </div>`
      )
      .join("");
    initReveal();
  } catch (e) {
    wrap.innerHTML = '<p class="empty-state">Unable to load stylists.</p>';
  }
}

function goToBooking(serviceName) {
  if (!getCustomer()) {
    showToast("Please login to book an appointment", "error");
    setTimeout(() => (window.location.href = "login.html"), 1200);
    return;
  }
  localStorage.setItem("selected_service", serviceName);
  window.location.href = "booking.html";
}

/* ============================================================
   Auth Pages
   ============================================================ */
async function handleRegister(e) {
  e.preventDefault();
  const data = {
    full_name: document.getElementById("full_name").value,
    email: document.getElementById("email").value,
    phone: document.getElementById("phone").value,
    gender: document.getElementById("gender").value,
    password: document.getElementById("password").value,
  };
  try {
    const res = await api("/api/customers/add/", {
      method: "POST",
      body: JSON.stringify(data),
    });
    showToast("Registration successful! Please login.");
    setTimeout(() => (window.location.href = "login.html"), 1500);
  } catch (e) {
    /* toast handled */
  }
}

async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const role = document.getElementById("role").value;
  try {
    if (role === "admin") {
      const res = await api("/api/admin/login/", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      saveAdmin(res.admin);
      showToast("Welcome, Admin!");
      setTimeout(() => (window.location.href = "admin_dashboard.html"), 1200);
    } else {
      const res = await api("/api/customers/login/", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      saveCustomer(res.customer);
      showToast("Welcome, " + res.customer.full_name.split(" ")[0] + "!");
      setTimeout(() => (window.location.href = "customer_dashboard.html"), 1200);
    }
  } catch (e) {
    /* toast handled */
  }
}

function handleLogout() {
  clearCustomer();
  clearAdmin();
  showToast("Logged out successfully");
  setTimeout(() => (window.location.href = "index.html"), 1000);
}

/* ============================================================
   Services Page
   ============================================================ */
let allServices = [];

async function loadServicesPage() {
  const wrap = document.getElementById("services-grid");
  if (!wrap) return;
  try {
    allServices = await api("/api/services/");
    renderServices(allServices);
  } catch (e) {
    wrap.innerHTML = '<p class="empty-state">Unable to load services.</p>';
  }
}

function renderServices(list) {
  const wrap = document.getElementById("services-grid");
  if (!wrap) return;
  if (!list.length) {
    wrap.innerHTML = '<p class="empty-state">No services found.</p>';
    return;
  }
  wrap.innerHTML = list
    .map(
      (s) => `
    <div class="service-card">
      <div class="service-card__media">
        <img src="${serviceImage(s.service_name)}" alt="${s.service_name}" loading="lazy" />
        <span class="service-card__badge">${s.category}</span>
      </div>
      <div class="service-card__body">
        <h3 class="service-card__title">${s.service_name}</h3>
        <p class="service-card__desc">${s.description}</p>
        <div class="service-card__meta">
          <span class="service-card__price">₹${s.price}</span>
          <span class="service-card__duration">${s.duration} min</span>
        </div>
        <button class="btn btn--primary btn--block btn--sm" onclick="goToBooking('${s.service_name}')">Book Now</button>
      </div>
    </div>`
    )
    .join("");
}

function filterServices(category) {
  document.querySelectorAll(".filter-chip").forEach((c) => c.classList.remove("active"));
  event.target.classList.add("active");
  if (category === "All") {
    renderServices(allServices);
  } else {
    renderServices(allServices.filter((s) => s.category === category));
  }
}

function searchServices() {
  const q = document.getElementById("service-search").value.toLowerCase();
  const filtered = allServices.filter(
    (s) =>
      s.service_name.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q)
  );
  renderServices(filtered);
}

/* ============================================================
   Stylists Page
   ============================================================ */
async function loadStylistsPage() {
  const wrap = document.getElementById("stylists-grid");
  if (!wrap) return;
  try {
    const stylists = await api("/api/stylists/");
    if (!stylists.length) {
      wrap.innerHTML = '<p class="empty-state">No stylists found.</p>';
      return;
    }
    wrap.innerHTML = stylists
      .map(
        (s) => `
      <div class="stylist-card">
        <div class="stylist-card__media">
          <img src="${stylistImage(s.stylist_name)}" alt="${s.stylist_name}" loading="lazy" />
        </div>
        <div class="stylist-card__body">
          <h3 class="stylist-card__name">${s.stylist_name}</h3>
          <p class="stylist-card__spec">${s.specialization}</p>
          <div class="stylist-card__info">
            <span>${s.experience} yrs exp</span>
            <span>${s.phone}</span>
          </div>
          <span class="stylist-card__status ${statusClass(s.availability)}">${s.availability}</span>
        </div>
      </div>`
      )
      .join("");
  } catch (e) {
    wrap.innerHTML = '<p class="empty-state">Unable to load stylists.</p>';
  }
}

/* ============================================================
   Booking Page
   ============================================================ */
let bookingServices = [];
let bookingStylists = [];

async function loadBookingPage() {
  if (!requireCustomer()) return;
  const serviceSel = document.getElementById("service-select");
  const stylistSel = document.getElementById("stylist-select");
  if (!serviceSel || !stylistSel) return;

  try {
    bookingServices = await api("/api/services/");
    bookingStylists = await api("/api/stylists/");

    serviceSel.innerHTML =
      '<option value="">Select a service</option>' +
      bookingServices
        .map((s) => `<option value="${s.service_name}" data-price="${s.price}">${s.service_name} — ₹${s.price}</option>`)
        .join("");

    stylistSel.innerHTML =
      '<option value="">Select a stylist</option>' +
      bookingStylists
        .map((s) => `<option value="${s.stylist_name}">${s.stylist_name} (${s.specialization})</option>`)
        .join("");

    const preSelected = localStorage.getItem("selected_service");
    if (preSelected) {
      serviceSel.value = preSelected;
      updateBookingSummary();
      localStorage.removeItem("selected_service");
    }
  } catch (e) {
    /* handled */
  }
}

function updateBookingSummary() {
  const serviceSel = document.getElementById("service-select");
  const stylistSel = document.getElementById("stylist-select");
  const dateInput = document.getElementById("appointment_date");
  const timeInput = document.getElementById("appointment_time");
  const summaryService = document.getElementById("summary-service");
  const summaryStylist = document.getElementById("summary-stylist");
  const summaryDate = document.getElementById("summary-date");
  const summaryTime = document.getElementById("summary-time");
  const summaryTotal = document.getElementById("summary-total");
  if (!summaryService) return;

  summaryService.textContent = serviceSel.value || "—";
  summaryStylist.textContent = stylistSel.value || "—";
  summaryDate.textContent = dateInput.value || "—";
  summaryTime.textContent = timeInput.value || "—";

  const opt = serviceSel.options[serviceSel.selectedIndex];
  const price = opt && opt.dataset.price ? parseFloat(opt.dataset.price) : 0;
  summaryTotal.textContent = "₹" + price;
}

async function handleBooking(e) {
  e.preventDefault();
  if (!requireCustomer()) return;
  const customer = getCustomer();
  const serviceSel = document.getElementById("service-select");
  const opt = serviceSel.options[serviceSel.selectedIndex];
  const price = opt ? parseFloat(opt.dataset.price) : 0;

  const data = {
    customer_name: customer.full_name,
    stylist_name: document.getElementById("stylist-select").value,
    service_name: serviceSel.value,
    appointment_date: document.getElementById("appointment_date").value,
    appointment_time: document.getElementById("appointment_time").value,
    total_amount: price,
    appointment_status: "Booked",
  };

  if (!data.service_name || !data.stylist_name || !data.appointment_date || !data.appointment_time) {
    showToast("Please fill all fields", "error");
    return;
  }

  try {
    const res = await api("/api/appointments/add/", {
      method: "POST",
      body: JSON.stringify(data),
    });
    localStorage.setItem("pending_appointment", JSON.stringify(res.appointment));
    showToast("Appointment booked! Proceed to payment.");
    setTimeout(() => (window.location.href = "payment.html"), 1200);
  } catch (e) {
    /* handled */
  }
}

/* ============================================================
   Payment Page
   ============================================================ */
function loadPaymentPage() {
  if (!requireCustomer()) return;
  const appt = JSON.parse(localStorage.getItem("pending_appointment") || "null");
  const summary = document.getElementById("payment-summary");
  if (!summary) return;
  if (!appt) {
    summary.innerHTML = '<p class="empty-state">No pending appointment. Book one first.</p>';
    return;
  }
  summary.innerHTML = `
    <div class="summary-row"><span>Customer</span><span>${appt.customer_name}</span></div>
    <div class="summary-row"><span>Service</span><span>${appt.service_name}</span></div>
    <div class="summary-row"><span>Stylist</span><span>${appt.stylist_name}</span></div>
    <div class="summary-row"><span>Date</span><span>${appt.appointment_date}</span></div>
    <div class="summary-row"><span>Time</span><span>${appt.appointment_time}</span></div>
    <div class="summary-row"><span>Appointment ID</span><span>#${appt.appointment_id}</span></div>
    <div class="summary-total"><span>Total</span><span>₹${appt.total_amount}</span></div>
  `;
  document.getElementById("amount-display").textContent = "₹" + appt.total_amount;
  document.getElementById("appointment-id").value = appt.appointment_id;
}

async function handlePayment(e) {
  e.preventDefault();
  if (!requireCustomer()) return;
  const customer = getCustomer();
  const appt = JSON.parse(localStorage.getItem("pending_appointment") || "null");
  if (!appt) {
    showToast("No pending appointment", "error");
    return;
  }
  const data = {
    customer_name: customer.full_name,
    appointment_id: appt.appointment_id,
    amount: appt.total_amount,
    payment_method: document.getElementById("payment_method").value,
    payment_status: "Paid",
    payment_date: new Date().toISOString().split("T")[0],
  };
  try {
    await api("/api/payments/add/", {
      method: "POST",
      body: JSON.stringify(data),
    });
    localStorage.removeItem("pending_appointment");
    showToast("Payment successful! Your appointment is confirmed.");
    setTimeout(() => (window.location.href = "customer_dashboard.html"), 1500);
  } catch (e) {
    /* handled */
  }
}

/* ============================================================
   Customer Dashboard
   ============================================================ */
function loadCustomerDashboard() {
  if (!requireCustomer()) return;
  const customer = getCustomer();
  const nameEl = document.getElementById("customer-name");
  if (nameEl) nameEl.textContent = customer.full_name;
  loadCustomerAppointments(customer.full_name);
  loadCustomerPayments(customer.full_name);
}

async function loadCustomerAppointments(customerName) {
  const wrap = document.getElementById("customer-appointments");
  if (!wrap) return;
  wrap.innerHTML = '<div class="loading"><div class="spinner"></div>Loading appointments...</div>';
  try {
    const appts = await api("/api/appointments/?customer_name=" + encodeURIComponent(customerName));
    if (!appts.length) {
      wrap.innerHTML = '<p class="empty-state">No appointments yet.</p>';
      return;
    }
    wrap.innerHTML = `
      <table class="data-table">
        <thead>
          <tr><th>Service</th><th>Stylist</th><th>Date</th><th>Time</th><th>Amount</th><th>Status</th></tr>
        </thead>
        <tbody>
          ${appts
            .map(
              (a) => `
            <tr>
              <td>${a.service_name}</td>
              <td>${a.stylist_name}</td>
              <td>${a.appointment_date}</td>
              <td>${a.appointment_time}</td>
              <td>₹${a.total_amount}</td>
              <td><span class="badge ${badgeClass(a.appointment_status)}">${a.appointment_status}</span></td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>`;
  } catch (e) {
    wrap.innerHTML = '<p class="empty-state">Unable to load appointments.</p>';
  }
}

async function loadCustomerPayments(customerName) {
  const wrap = document.getElementById("customer-payments");
  if (!wrap) return;
  wrap.innerHTML = '<div class="loading"><div class="spinner"></div>Loading payments...</div>';
  try {
    const payments = await api("/api/payments/?customer_name=" + encodeURIComponent(customerName));
    if (!payments.length) {
      wrap.innerHTML = '<p class="empty-state">No payment history.</p>';
      return;
    }
    wrap.innerHTML = `
      <table class="data-table">
        <thead>
          <tr><th>Payment ID</th><th>Appointment</th><th>Amount</th><th>Method</th><th>Status</th><th>Date</th></tr>
        </thead>
        <tbody>
          ${payments
            .map(
              (p) => `
            <tr>
              <td>#${p.payment_id}</td>
              <td>#${p.appointment_id}</td>
              <td>₹${p.amount}</td>
              <td>${p.payment_method}</td>
              <td><span class="badge ${badgeClass(p.payment_status)}">${p.payment_status}</span></td>
              <td>${p.payment_date}</td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>`;
  } catch (e) {
    wrap.innerHTML = '<p class="empty-state">Unable to load payments.</p>';
  }
}

/* ============================================================
   Admin Dashboard
   ============================================================ */
let adminTab = "services";
let adminData = { services: [], stylists: [], customers: [], appointments: [], payments: [] };

function loadAdminDashboard() {
  if (!requireAdmin()) return;
  switchAdminTab("services");
}

async function switchAdminTab(tab) {
  adminTab = tab;
  document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
  const btn = document.querySelector(`.tab-btn[data-tab="${tab}"]`);
  if (btn) btn.classList.add("active");
  await loadAdminData(tab);
  renderAdminTable(tab);
}

async function loadAdminData(tab) {
  const body = document.getElementById("admin-body");
  if (!body) return;
  body.innerHTML = '<div class="loading"><div class="spinner"></div>Loading...</div>';
  try {
    adminData[tab] = await api(`/api/${tab}/`);
    renderAdminTable(tab);
    updateAdminStats();
  } catch (e) {
    body.innerHTML = '<p class="empty-state">Unable to load data.</p>';
  }
}

function updateAdminStats() {
  const setStat = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };
  setStat("stat-services", adminData.services.length);
  setStat("stat-stylists", adminData.stylists.length);
  setStat("stat-appointments", adminData.appointments.length);
  setStat("stat-payments", adminData.payments.length);
}

function renderAdminTable(tab) {
  const body = document.getElementById("admin-body");
  if (!body) return;
  const data = adminData[tab];
  const addBtn = `<button class="btn btn--primary btn--sm" onclick="openAddModal('${tab}')">+ Add New</button>`;
  if (!data.length) {
    body.innerHTML = addBtn + '<p class="empty-state">No records found. Click "Add New" to create one.</p>';
    return;
  }

  const configs = {
    services: {
      headers: ["ID", "Name", "Category", "Duration", "Price", "Description", "Actions"],
      row: (s) => [
        s.service_id, s.service_name, s.category, s.duration + " min", "₹" + s.price, s.description,
        actionButtons(tab, s.service_id),
      ],
    },
    stylists: {
      headers: ["ID", "Name", "Specialization", "Exp", "Phone", "Availability", "Actions"],
      row: (s) => [
        s.stylist_id, s.stylist_name, s.specialization, s.experience + " yrs", s.phone,
        `<span class="badge ${statusClass(s.availability)}">${s.availability}</span>`,
        actionButtons(tab, s.stylist_id),
      ],
    },
    customers: {
      headers: ["ID", "Name", "Email", "Phone", "Gender", "Actions"],
      row: (c) => [c.customer_id, c.full_name, c.email, c.phone, c.gender, actionButtons(tab, c.customer_id)],
    },
    appointments: {
      headers: ["ID", "Customer", "Stylist", "Service", "Date", "Time", "Amount", "Status", "Actions"],
      row: (a) => [
        a.appointment_id, a.customer_name, a.stylist_name, a.service_name,
        a.appointment_date, a.appointment_time, "₹" + a.total_amount,
        `<span class="badge ${badgeClass(a.appointment_status)}">${a.appointment_status}</span>`,
        actionButtons(tab, a.appointment_id),
      ],
    },
    payments: {
      headers: ["ID", "Customer", "Appt ID", "Amount", "Method", "Status", "Date", "Actions"],
      row: (p) => [
        p.payment_id, p.customer_name, p.appointment_id, "₹" + p.amount,
        p.payment_method, `<span class="badge ${badgeClass(p.payment_status)}">${p.payment_status}</span>`,
        p.payment_date, actionButtons(tab, p.payment_id),
      ],
    },
  };

  const cfg = configs[tab];
  body.innerHTML =
    addBtn +
    `
    <div class="table-wrap" style="margin-top:16px">
      <table class="data-table">
        <thead><tr>${cfg.headers.map((h) => `<th>${h}</th>`).join("")}</tr></thead>
        <tbody>
          ${data.map((item) => `<tr>${cfg.row(item).map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}
        </tbody>
      </table>
    </div>`;
}

function actionButtons(tab, id) {
  return `
    <button class="btn btn--ghost btn--sm" onclick="openEditModal('${tab}', ${id})">Edit</button>
    <button class="btn btn--danger btn--sm" onclick="deleteRecord('${tab}', ${id})">Delete</button>`;
}

/* ---------- Admin Add/Edit modal ---------- */
function openAddModal(tab) {
  const modal = document.getElementById("modal");
  const title = document.getElementById("modal-title");
  const form = document.getElementById("modal-form");
  title.textContent = "Add " + tab.slice(0, -1);
  form.innerHTML = formFields(tab, {});
  form.onsubmit = (e) => handleAddSubmit(e, tab);
  modal.classList.add("show");
}

function openEditModal(tab, id) {
  const item = adminData[tab].find((x) => firstId(x, tab) === id);
  if (!item) return;
  const modal = document.getElementById("modal");
  const title = document.getElementById("modal-title");
  const form = document.getElementById("modal-form");
  title.textContent = "Edit " + tab.slice(0, -1);
  form.innerHTML = formFields(tab, item);
  form.onsubmit = (e) => handleEditSubmit(e, tab, id);
  modal.classList.add("show");
}

function firstId(item, tab) {
  const keys = { services: "service_id", stylists: "stylist_id", customers: "customer_id", appointments: "appointment_id", payments: "payment_id" };
  return item[keys[tab]];
}

function formFields(tab, item) {
  const val = (v) => (v !== undefined && v !== null ? v : "");
  const field = (name, label, value, type = "text") => `
    <div class="form-group">
      <label class="form-label">${label}</label>
      <input class="form-control" name="${name}" type="${type}" value="${val(value)}" required />
    </div>`;

  if (tab === "services") {
    return `
      ${field("service_name", "Service Name", item.service_name)}
      <div class="form-group">
        <label class="form-label">Category</label>
        <select class="form-control" name="category">
          ${["Hair Cut", "Hair Styling", "Hair Coloring", "Facial", "Spa", "Massage", "Manicure", "Pedicure"]
            .map((c) => `<option ${item.category === c ? "selected" : ""}>${c}</option>`)
            .join("")}
        </select>
      </div>
      ${field("duration", "Duration (min)", item.duration, "number")}
      ${field("price", "Price (₹)", item.price, "number")}
      <div class="form-group">
        <label class="form-label">Description</label>
        <textarea class="form-control" name="description" rows="3" required>${val(item.description)}</textarea>
      </div>`;
  }
  if (tab === "stylists") {
    return `
      ${field("stylist_name", "Stylist Name", item.stylist_name)}
      ${field("specialization", "Specialization", item.specialization)}
      ${field("experience", "Experience (yrs)", item.experience, "number")}
      ${field("phone", "Phone", item.phone)}
      <div class="form-group">
        <label class="form-label">Availability</label>
        <select class="form-control" name="availability">
          ${["Available", "Busy", "Leave"].map((a) => `<option ${item.availability === a ? "selected" : ""}>${a}</option>`).join("")}
        </select>
      </div>`;
  }
  if (tab === "customers") {
    return `
      ${field("full_name", "Full Name", item.full_name)}
      ${field("email", "Email", item.email, "email")}
      ${field("phone", "Phone", item.phone)}
      <div class="form-group">
        <label class="form-label">Gender</label>
        <select class="form-control" name="gender">
          ${["Male", "Female", "Other"].map((g) => `<option ${item.gender === g ? "selected" : ""}>${g}</option>`).join("")}
        </select>
      </div>
      ${field("password", "Password", item.password)}`;
  }
  if (tab === "appointments") {
    return `
      ${field("customer_name", "Customer Name", item.customer_name)}
      ${field("stylist_name", "Stylist Name", item.stylist_name)}
      ${field("service_name", "Service Name", item.service_name)}
      ${field("appointment_date", "Date", item.appointment_date, "date")}
      ${field("appointment_time", "Time", item.appointment_time, "time")}
      ${field("total_amount", "Total Amount", item.total_amount, "number")}
      <div class="form-group">
        <label class="form-label">Status</label>
        <select class="form-control" name="appointment_status">
          ${["Booked", "Completed", "Cancelled"].map((s) => `<option ${item.appointment_status === s ? "selected" : ""}>${s}</option>`).join("")}
        </select>
      </div>`;
  }
  if (tab === "payments") {
    return `
      ${field("customer_name", "Customer Name", item.customer_name)}
      ${field("appointment_id", "Appointment ID", item.appointment_id, "number")}
      ${field("amount", "Amount", item.amount, "number")}
      <div class="form-group">
        <label class="form-label">Payment Method</label>
        <select class="form-control" name="payment_method">
          ${["UPI", "Credit Card", "Debit Card", "Cash"].map((m) => `<option ${item.payment_method === m ? "selected" : ""}>${m}</option>`).join("")}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Payment Status</label>
        <select class="form-control" name="payment_status">
          ${["Paid", "Pending", "Failed"].map((s) => `<option ${item.payment_status === s ? "selected" : ""}>${s}</option>`).join("")}
        </select>
      </div>
      ${field("payment_date", "Payment Date", item.payment_date, "date")}`;
  }
  return "";
}

function formData(form) {
  const data = {};
  new FormData(form).forEach((v, k) => (data[k] = v));
  return data;
}

async function handleAddSubmit(e, tab) {
  e.preventDefault();
  const data = formData(e.target);
  try {
    await api(`/api/${tab}/add/`, { method: "POST", body: JSON.stringify(data) });
    showToast("Added successfully");
    closeModal();
    loadAdminData(tab);
  } catch (e) {}
}

async function handleEditSubmit(e, tab, id) {
  e.preventDefault();
  const data = formData(e.target);
  try {
    await api(`/api/${tab}/update/${id}/`, { method: "PUT", body: JSON.stringify(data) });
    showToast("Updated successfully");
    closeModal();
    loadAdminData(tab);
  } catch (e) {}
}

async function deleteRecord(tab, id) {
  if (!confirm("Delete this record?")) return;
  try {
    await api(`/api/${tab}/delete/${id}/`, { method: "DELETE" });
    showToast("Deleted successfully");
    loadAdminData(tab);
  } catch (e) {}
}

function closeModal() {
  const modal = document.getElementById("modal");
  if (modal) modal.classList.remove("show");
}

/* ============================================================
   Helpers
   ============================================================ */
function statusClass(status) {
  return {
    Available: "status-available",
    Busy: "status-busy",
    Leave: "status-leave",
    available: "status-available",
    busy: "status-busy",
    leave: "status-leave",
  }[status] || "status-available";
}

function badgeClass(status) {
  return {
    Booked: "badge--booked",
    Completed: "badge--completed",
    Cancelled: "badge--cancelled",
    Paid: "badge--paid",
    Pending: "badge--pending",
    Failed: "badge--failed",
  }[status] || "badge--booked";
}

function serviceImage(name) {
  const map = {
    "Hair Spa": "https://images.pexels.com/photos/3993449/pexels-photo-3993449.jpeg?auto=compress&cs=tinysrgb&w=600",
    "Classic Haircut": "https://images.pexels.com/photos/3992866/pexels-photo-3992866.jpeg?auto=compress&cs=tinysrgb&w=600",
    "Hair Coloring": "https://images.pexels.com/photos/3993452/pexels-photo-3993452.jpeg?auto=compress&cs=tinysrgb&w=600",
    "Glow Facial": "https://images.pexels.com/photos/3997379/pexels-photo-3997379.jpeg?auto=compress&cs=tinysrgb&w=600",
    "Aroma Massage": "https://images.pexels.com/photos/3997991/pexels-photo-3997991.jpeg?auto=compress&cs=tinysrgb&w=600",
    "Manicure": "https://images.pexels.com/photos/3997385/pexels-photo-3997385.jpeg?auto=compress&cs=tinysrgb&w=600",
    "Pedicure": "https://images.pexels.com/photos/3997389/pexels-photo-3997389.jpeg?auto=compress&cs=tinysrgb&w=600",
    "Bridal Styling": "https://images.pexels.com/photos/3993456/pexels-photo-3993456.jpeg?auto=compress&cs=tinysrgb&w=600",
  };
  return map[name] || "https://images.pexels.com/photos/3993449/pexels-photo-3993449.jpeg?auto=compress&cs=tinysrgb&w=600";
}

function stylistImage(name) {
  const images = [
    "https://images.pexels.com/photos/3992866/pexels-photo-3992866.jpeg?auto=compress&cs=tinysrgb&w=600",
    "https://images.pexels.com/photos/3993449/pexels-photo-3993449.jpeg?auto=compress&cs=tinysrgb&w=600",
    "https://images.pexels.com/photos/3993452/pexels-photo-3993452.jpeg?auto=compress&cs=tinysrgb&w=600",
    "https://images.pexels.com/photos/3997379/pexels-photo-3997379.jpeg?auto=compress&cs=tinysrgb&w=600",
    "https://images.pexels.com/photos/3997991/pexels-photo-3997991.jpeg?auto=compress&cs=tinysrgb&w=600",
    "https://images.pexels.com/photos/3997385/pexels-photo-3997385.jpeg?auto=compress&cs=tinysrgb&w=600",
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return images[Math.abs(hash) % images.length];
}

/* ============================================================
   Page init
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
  initReveal();
  const page = document.body.dataset.page;
  if (page === "home") {
    loadFeaturedServices();
    loadPopularStylists();
  } else if (page === "services") {
    loadServicesPage();
  } else if (page === "stylists") {
    loadStylistsPage();
  } else if (page === "booking") {
    loadBookingPage();
  } else if (page === "payment") {
    loadPaymentPage();
  } else if (page === "customer-dashboard") {
    loadCustomerDashboard();
  } else if (page === "admin-dashboard") {
    loadAdminDashboard();
  }
});
