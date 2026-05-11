const STORAGE_KEYS = {
  users: "pps_users",
  orders: "pps_orders",
  session: "pps_session",
  admin: "pps_admin_unlocked",
};

const ADMIN_PASSWORD = "change-me-before-live";

const $ = (selector) => document.querySelector(selector);
const template = $("#orderCardTemplate");

const state = {
  users: readJson(STORAGE_KEYS.users, []),
  orders: readJson(STORAGE_KEYS.orders, seedOrders()),
  session: readJson(STORAGE_KEYS.session, null),
  adminUnlocked: readJson(STORAGE_KEYS.admin, false),
};

function readJson(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function seedOrders() {
  return [
    {
      id: crypto.randomUUID(),
      userId: "demo-customer",
      customerName: "Demo Customer",
      customerEmail: "demo@example.com",
      size: "Family Favorite - 300 pieces - $39",
      notes: "Please keep faces centered and make the box label say Family Game Night.",
      image: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 600'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' x2='1' y1='0' y2='1'%3E%3Cstop stop-color='%23ffb84d'/%3E%3Cstop offset='0.5' stop-color='%23ff7ab6'/%3E%3Cstop offset='1' stop-color='%233f3dff'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect fill='url(%23g)' width='600' height='600'/%3E%3Ccircle cx='300' cy='240' r='105' fill='%23fff' opacity='.85'/%3E%3Cpath d='M120 520c45-120 315-120 360 0' fill='%23fff' opacity='.85'/%3E%3C/svg%3E",
      status: "pending",
      createdAt: new Date().toISOString(),
      reviewedAt: null,
    },
  ];
}

function persist() {
  writeJson(STORAGE_KEYS.users, state.users);
  writeJson(STORAGE_KEYS.orders, state.orders);
  writeJson(STORAGE_KEYS.session, state.session);
  writeJson(STORAGE_KEYS.admin, state.adminUnlocked);
}

function activeUser() {
  return state.users.find((user) => user.id === state.session?.userId) || null;
}

function setMessage(element, message, type = "info") {
  element.textContent = message;
  element.dataset.type = type;
}

function handleAuth(event) {
  event.preventDefault();
  const action = event.submitter?.dataset.authAction;
  const name = $("#name").value.trim();
  const email = $("#email").value.trim().toLowerCase();
  const password = $("#password").value;
  const message = $("#authMessage");

  if (!email || password.length < 6) {
    setMessage(message, "Enter a valid email and a password with at least 6 characters.");
    return;
  }

  if (action === "signup") {
    if (!name) {
      setMessage(message, "Add your full name to create an account.");
      return;
    }

    if (state.users.some((user) => user.email === email)) {
      setMessage(message, "That email already has an account. Use sign in instead.");
      return;
    }

    const user = { id: crypto.randomUUID(), name, email, password };
    state.users.push(user);
    state.session = { userId: user.id };
    setMessage(message, `Welcome, ${name}. You can now submit a picture puzzle order.`);
  } else {
    const user = state.users.find((candidate) => candidate.email === email && candidate.password === password);

    if (!user) {
      setMessage(message, "No matching account found. Check your email/password or create an account.");
      return;
    }

    state.session = { userId: user.id };
    setMessage(message, `Signed in as ${user.name}.`);
  }

  persist();
  render();
}

function handleOrder(event) {
  event.preventDefault();
  const message = $("#orderMessage");
  const user = activeUser();

  if (!user) {
    setMessage(message, "Create an account or sign in before submitting an order.");
    location.hash = "#auth";
    return;
  }

  const file = $("#photoUpload").files[0];
  if (!file) {
    setMessage(message, "Choose a picture first.");
    return;
  }

  if (!file.type.startsWith("image/")) {
    setMessage(message, "Only image files are accepted.");
    return;
  }

  if (file.size > 2_500_000) {
    setMessage(message, "Please upload an image smaller than 2.5 MB for this demo.");
    return;
  }

  const reader = new FileReader();
  reader.addEventListener("load", () => {
    state.orders.unshift({
      id: crypto.randomUUID(),
      userId: user.id,
      customerName: user.name,
      customerEmail: user.email,
      size: $("#puzzleSize").value,
      notes: $("#orderNotes").value.trim() || "No special notes.",
      image: reader.result,
      status: "pending",
      createdAt: new Date().toISOString(),
      reviewedAt: null,
    });

    event.target.reset();
    setMessage(message, "Order submitted. The admin must approve the picture before production.");
    persist();
    render();
    location.hash = "#dashboard";
  });
  reader.readAsDataURL(file);
}

function handleAdminLogin(event) {
  event.preventDefault();
  const password = $("#adminPassword").value;
  state.adminUnlocked = password === ADMIN_PASSWORD;
  persist();
  render();

  if (!state.adminUnlocked) {
    alert("Wrong admin password. Change the demo password in assets/app.js before going live.");
  }
}

function reviewOrder(id, status) {
  state.orders = state.orders.map((order) =>
    order.id === id ? { ...order, status, reviewedAt: new Date().toISOString() } : order,
  );
  persist();
  render();
}

function renderOrderList(container, orders, options = {}) {
  container.innerHTML = "";

  if (!orders.length) {
    container.innerHTML = `<div class="empty-state">${options.emptyMessage || "No orders yet."}</div>`;
    return;
  }

  orders.forEach((order) => {
    const card = template.content.firstElementChild.cloneNode(true);
    const status = card.querySelector(".status-pill");
    card.querySelector(".order-image").src = order.image;
    card.querySelector("h3").textContent = order.size;
    card.querySelector(".order-owner").textContent = `${order.customerName} · ${order.customerEmail}`;
    card.querySelector(".order-notes").textContent = order.notes;
    card.querySelector(".order-date").textContent = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(order.createdAt));
    status.textContent = order.status;
    status.classList.add(`status-${order.status}`);

    if (options.admin) {
      const actions = card.querySelector(".admin-actions");
      const approve = document.createElement("button");
      const reject = document.createElement("button");
      approve.className = "button primary";
      approve.type = "button";
      approve.textContent = "Approve picture";
      approve.addEventListener("click", () => reviewOrder(order.id, "approved"));
      reject.className = "button danger";
      reject.type = "button";
      reject.textContent = "Reject picture";
      reject.addEventListener("click", () => reviewOrder(order.id, "rejected"));
      actions.append(approve, reject);
    }

    container.append(card);
  });
}

function exportOrders() {
  const blob = new Blob([JSON.stringify(state.orders, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `picture-puzzle-orders-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(link.href);
}

function resetDemoData() {
  if (!confirm("Reset all local demo customers and orders?")) return;
  localStorage.clear();
  state.users = [];
  state.orders = seedOrders();
  state.session = null;
  state.adminUnlocked = false;
  persist();
  render();
}

function render() {
  const user = activeUser();
  const customerOrders = user ? state.orders.filter((order) => order.userId === user.id) : [];
  renderOrderList($("#customerOrders"), customerOrders, {
    emptyMessage: user ? "You have not submitted an order yet." : "Sign in to see your orders.",
  });

  $("#adminTools").hidden = !state.adminUnlocked;
  renderOrderList($("#adminOrders"), state.adminUnlocked ? state.orders : [], {
    admin: state.adminUnlocked,
    emptyMessage: state.adminUnlocked ? "No orders to review yet." : "Unlock admin to review customer pictures.",
  });

  $("#signOutButton").textContent = user ? `Sign out ${user.name}` : "Sign out";
}

$("#authForm").addEventListener("submit", handleAuth);
$("#orderForm").addEventListener("submit", handleOrder);
$("#adminLoginForm").addEventListener("submit", handleAdminLogin);
$("#signOutButton").addEventListener("click", () => {
  state.session = null;
  persist();
  render();
});
$("#exportButton").addEventListener("click", exportOrders);
$("#resetDemoButton").addEventListener("click", resetDemoData);
$("#menuButton").addEventListener("click", () => {
  const links = $("#navLinks");
  const open = links.classList.toggle("open");
  $("#menuButton").setAttribute("aria-expanded", String(open));
});

$("#year").textContent = new Date().getFullYear();
persist();
render();
