const form = document.getElementById("applicationForm");
const tableBody = document.getElementById("applicationTable");
const searchInput = document.getElementById("searchInput");
const filterStatus = document.getElementById("filterStatus");
const formTitle = document.getElementById("formTitle");
const submitButton = document.querySelector(".submit-btn");

const defaultApplications = [
  {
    id: 1,
    company: "Google",
    jobTitle: "Frontend Engineer",
    date: "2026-08-06",
    status: "Applied",
    notes: "Portfolio submitted, waiting for recruiter review."
  },
  {
    id: 2,
    company: "Microsoft",
    jobTitle: "Product Designer",
    date: "2026-08-08",
    status: "Interview",
    notes: "Interview scheduled for Thursday at 10:00 AM."
  },
  {
    id: 3,
    company: "Stripe",
    jobTitle: "Full-Stack Developer",
    date: "2026-08-03",
    status: "Rejected",
    notes: "Role closed after final round; follow-up not required."
  },
  {
    id: 4,
    company: "Notion",
    jobTitle: "UX Engineer",
    date: "2026-08-10",
    status: "Offer",
    notes: "Offer reviewed and negotiation discussion is pending."
  }
];

const storedApplications = JSON.parse(localStorage.getItem("applications"));
let applications = storedApplications && storedApplications.length ? storedApplications : defaultApplications;
let editingId = null;

if (!localStorage.getItem("applications")) {
  localStorage.setItem("applications", JSON.stringify(applications));
}

form.addEventListener("submit", function (event) {
  event.preventDefault();

  const company = document.getElementById("company").value.trim();
  const jobTitle = document.getElementById("job-title").value.trim();
  const date = document.getElementById("date").value;
  const status = document.getElementById("status").value;
  const notes = document.getElementById("notes").value.trim();

  if (!company || !jobTitle || !date) {
    alert("Please complete all required fields.");
    return;
  }

  if (editingId !== null) {
    applications = applications.map((application) => {
      if (application.id === editingId) {
        return {
          ...application,
          company,
          jobTitle,
          date,
          status,
          notes
        };
      }
      return application;
    });

    editingId = null;
    formTitle.textContent = "Add application";
    submitButton.textContent = "Add application";
  } else {
    const newApplication = {
      id: Date.now(),
      company,
      jobTitle,
      date,
      status,
      notes
    };

    applications.push(newApplication);
  }

  saveApplications();
  displayApplications();
  updateStatistics();
  form.reset();
});

function saveApplications() {
  localStorage.setItem("applications", JSON.stringify(applications));
}

function displayApplications() {
  tableBody.innerHTML = "";

  const searchText = searchInput.value.trim().toLowerCase();
  const selectedStatus = filterStatus.value;

  const filteredApplications = applications.filter((application) => {
    const matchesSearch =
      application.company.toLowerCase().includes(searchText) ||
      application.jobTitle.toLowerCase().includes(searchText);

    const matchesStatus = selectedStatus === "all" || application.status === selectedStatus;

    return matchesSearch && matchesStatus;
  });

  if (!filteredApplications.length) {
    tableBody.innerHTML = '<tr><td colspan="6" class="empty-state">No matching applications found.</td></tr>';
    return;
  }

  filteredApplications.forEach((application) => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${application.company}</td>
      <td>${application.jobTitle}</td>
      <td>${application.date}</td>
      <td><span class="status ${application.status.toLowerCase()}">${application.status}</span></td>
      <td>${application.notes || "—"}</td>
      <td>
        <div class="table-actions">
          <button class="table-btn table-btn--edit" type="button" onclick="editApplication(${application.id})">Edit</button>
          <button class="table-btn table-btn--delete" type="button" onclick="deleteApplication(${application.id})">Delete</button>
        </div>
      </td>
    `;

    tableBody.appendChild(row);
  });
}

function editApplication(id) {
  const application = applications.find((item) => item.id === id);

  if (!application) {
    return;
  }

  document.getElementById("company").value = application.company;
  document.getElementById("job-title").value = application.jobTitle;
  document.getElementById("date").value = application.date;
  document.getElementById("status").value = application.status;
  document.getElementById("notes").value = application.notes;

  editingId = id;
  formTitle.textContent = "Edit application";
  submitButton.textContent = "Update application";

  form.scrollIntoView({ behavior: "smooth", block: "start" });
}

function deleteApplication(id) {
  const confirmed = window.confirm("Are you sure you want to delete this application?");

  if (!confirmed) {
    return;
  }

  applications = applications.filter((application) => application.id !== id);

  if (editingId === id) {
    editingId = null;
    form.reset();
    formTitle.textContent = "Add application";
    submitButton.textContent = "Add application";
  }

  saveApplications();
  displayApplications();
  updateStatistics();
}

function updateStatistics() {
  document.getElementById("totalApplications").textContent = applications.length;
  document.getElementById("appliedApplications").textContent = applications.filter((application) => application.status === "Applied").length;
  document.getElementById("interviewApplications").textContent = applications.filter((application) => application.status === "Interview").length;
  document.getElementById("rejectedApplications").textContent = applications.filter((application) => application.status === "Rejected").length;
  document.getElementById("offerApplications").textContent = applications.filter((application) => application.status === "Offer").length;
}

searchInput.addEventListener("input", displayApplications);
filterStatus.addEventListener("change", displayApplications);

updateStatistics();
displayApplications();
