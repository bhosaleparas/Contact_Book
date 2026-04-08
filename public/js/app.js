const API = "/api/contacts";

// Bootstrap modal instances (lazy-init)
const modals = {};
const getModal = (id) => {
  if (!modals[id]) modals[id] = new bootstrap.Modal(document.getElementById(id));
  return modals[id];
};

//  State
let allContacts = [];
let pendingDeleteId = null;
let pendingViewId   = null;

//  Utility
const initials = (c) =>
  ((c.firstName?.[0] ?? "") + (c.lastName?.[0] ?? "")).toUpperCase();

const fullName = (c) => `${c.firstName} ${c.lastName}`.trim();

const esc = (s) => {
  if (!s) return "";
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
};

function showAlert(message, type = "danger", area = "alertArea") {
  const el = document.getElementById(area);
  el.innerHTML = `
    <div class="alert alert-${type} alert-dismissible fade show" role="alert">
      ${esc(message)}
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    </div>`;
}

//  API helpers 
async function apiFetch(url, options = {}) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

//  Load & render contacts 
async function loadContacts() {
  try {
    allContacts = await apiFetch(API);
    renderTable(allContacts);
  } catch (e) {
    showAlert("Failed to load contacts: " + e.message);
  }
}

function renderTable(contacts) {
  const tbody = document.getElementById("contactList");
  const count = document.getElementById("countLabel");

  if (contacts.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5">
          <div class="empty-state">
            <i class="bi bi-person-x"></i>
            <div>No contacts found.</div>
          </div>
        </td>
      </tr>`;
    count.textContent = "";
    return;
  }

  tbody.innerHTML = contacts
    .map(
      (c) => `
    <tr data-id="${c.id}">
      <td>
        <div class="contact-name-cell">
          <div class="avatar">${initials(c)}</div>
          ${esc(fullName(c))}
        </div>
      </td>
      <td>${esc(c.phone) || '<span class="text-muted">—</span>'}</td>
      <td>${esc(c.email) || '<span class="text-muted">—</span>'}</td>
      <td>${esc(c.company) || '<span class="text-muted">—</span>'}</td>
      <td class="text-end">
        <button class="btn btn-sm btn-outline-primary me-1 btn-edit" data-id="${c.id}" title="Edit">
          <i class="bi bi-pencil"></i>
        </button>
        <button class="btn btn-sm btn-outline-danger btn-delete" data-id="${c.id}" data-name="${esc(fullName(c))}" title="Delete">
          <i class="bi bi-trash"></i>
        </button>
      </td>
    </tr>`
    )
    .join("");

  count.textContent = `${contacts.length} contact${contacts.length !== 1 ? "s" : ""}`;

  // Row click → view
  tbody.querySelectorAll("tr[data-id]").forEach((row) => {
    row.addEventListener("click", (e) => {
      if (e.target.closest("button")) return; 
      openViewModal(parseInt(row.dataset.id));
    });
  });

  // Edit buttons
  tbody.querySelectorAll(".btn-edit").forEach((btn) => {
    btn.addEventListener("click", () => openEditModal(parseInt(btn.dataset.id)));
  });

  // Delete buttons
  tbody.querySelectorAll(".btn-delete").forEach((btn) => {
    btn.addEventListener("click", () => openDeleteModal(parseInt(btn.dataset.id), btn.dataset.name));
  });
}

// search
let searchTimer;
document.getElementById("searchInput").addEventListener("input", (e) => {
  clearTimeout(searchTimer);
  const q = e.target.value.trim();
  if (!q) {
    renderTable(allContacts);
    return;
  }
  searchTimer = setTimeout(async () => {
    try {
      const results = await apiFetch(`${API}/search?q=${encodeURIComponent(q)}`);
      renderTable(results);
    } catch (err) {
      showAlert("Search error: " + err.message);
    }
  }, 300);
});

document.getElementById("clearSearch").addEventListener("click", () => {
  document.getElementById("searchInput").value = "";
  renderTable(allContacts);
});


// add cobtact
document.getElementById("btnAddContact").addEventListener("click", () => {
  document.getElementById("contactModalLabel").textContent = "Add Contact";
  document.getElementById("contactId").value = "";
  document.getElementById("contactForm").reset();
  document.getElementById("contactForm").classList.remove("was-validated");
  getModal("contactModal").show();
});


// save contact
document.getElementById("saveContact").addEventListener("click", async () => {
  const form = document.getElementById("contactForm");
  form.classList.add("was-validated");
  if (!form.checkValidity()) return;

  const id = document.getElementById("contactId").value;
  const body = {
    firstName: document.getElementById("firstName").value,
    lastName:  document.getElementById("lastName").value,
    phone:     document.getElementById("phone").value,
    email:     document.getElementById("email").value,
    company:   document.getElementById("company").value,
    address:   document.getElementById("address").value,
    notes:     document.getElementById("notes").value,
  };

  try {
    if (id) {
      await apiFetch(`${API}/${id}`, { method: "PUT", body: JSON.stringify(body) });
      showAlert("Contact updated successfully.", "success");
    } else {
      await apiFetch(API, { method: "POST", body: JSON.stringify(body) });
      showAlert("Contact added successfully.", "success");
    }
    getModal("contactModal").hide();
    await loadContacts();
  } catch (e) {
    showAlert(e.message);
  }
});


// view contact
function openViewModal(id) {
  const c = allContacts.find((x) => x.id === id);
  if (!c) return;
  pendingViewId = id;

  const row = (label, value) =>
    value
      ? `<div class="detail-row">
           <div class="detail-label">${label}</div>
           <div class="detail-value">${esc(value)}</div>
         </div>`
      : "";

  document.getElementById("viewModalBody").innerHTML = `
    <div class="d-flex align-items-center mb-3">
      <div class="avatar" style="width:48px;height:48px;font-size:1.1rem;">${initials(c)}</div>
      <div>
        <h5 class="mb-0">${esc(fullName(c))}</h5>
        ${c.company ? `<small class="text-muted">${esc(c.company)}</small>` : ""}
      </div>
    </div>
    ${row("Phone", c.phone)}
    ${row("Email", c.email)}
    ${row("Address", c.address)}
    ${row("Notes", c.notes)}
    <div class="text-muted small mt-3">Added: ${new Date(c.createdAt).toLocaleDateString()}</div>
  `;

  getModal("viewModal").show();
}

document.getElementById("viewEditBtn").addEventListener("click", () => {
  getModal("viewModal").hide();
  openEditModal(pendingViewId);
});

// edit 
function openEditModal(id) {
  const c = allContacts.find((x) => x.id === id);
  if (!c) return;

  document.getElementById("contactModalLabel").textContent = "Edit Contact";
  document.getElementById("contactId").value  = c.id;
  document.getElementById("firstName").value  = c.firstName ?? "";
  document.getElementById("lastName").value   = c.lastName  ?? "";
  document.getElementById("phone").value      = c.phone     ?? "";
  document.getElementById("email").value      = c.email     ?? "";
  document.getElementById("company").value    = c.company   ?? "";
  document.getElementById("address").value    = c.address   ?? "";
  document.getElementById("notes").value      = c.notes     ?? "";
  document.getElementById("contactForm").classList.remove("was-validated");

  getModal("contactModal").show();
}


// delete
function openDeleteModal(id, name) {
  pendingDeleteId = id;
  document.getElementById("deleteContactName").textContent = name;
  getModal("deleteModal").show();
}

document.getElementById("confirmDelete").addEventListener("click", async () => {
  try {
    await apiFetch(`${API}/${pendingDeleteId}`, { method: "DELETE" });
    getModal("deleteModal").hide();
    showAlert("Contact deleted.", "success");
    await loadContacts();
  } catch (e) {
    getModal("deleteModal").hide();
    showAlert("Delete failed: " + e.message);
  }
});


document.getElementById("btnMerge").addEventListener("click", () => {
  populateMergeSelects();
  document.getElementById("mergeAlert").innerHTML = "";
  getModal("mergeModal").show();
});

function populateMergeSelects() {
  const opts = allContacts
    .map((c) => `<option value="${c.id}">${esc(fullName(c))}</option>`)
    .join("");
  document.getElementById("mergePrimary").innerHTML   = opts;
  document.getElementById("mergeSecondary").innerHTML = opts;


  if (allContacts.length >= 2) {
    document.getElementById("mergeSecondary").value = allContacts[1].id;
  }
}

document.getElementById("confirmMerge").addEventListener("click", async () => {
  const primaryId   = parseInt(document.getElementById("mergePrimary").value);
  const secondaryId = parseInt(document.getElementById("mergeSecondary").value);

  if (primaryId === secondaryId) {
    document.getElementById("mergeAlert").innerHTML =
      `<div class="alert alert-warning">Please select two different contacts.</div>`;
    return;
  }

  try {
    const result = await apiFetch(`${API}/merge`, {
      method: "POST",
      body: JSON.stringify({ primaryId, secondaryId }),
    });
    getModal("mergeModal").hide();
    showAlert(`Contacts merged into "${fullName(result.contact)}" successfully.`, "success");
    await loadContacts();
  } catch (e) {
    document.getElementById("mergeAlert").innerHTML =
      `<div class="alert alert-danger">${esc(e.message)}</div>`;
  }
});


loadContacts();
