// INITIALIZE
document.addEventListener("DOMContentLoaded", async () => {
  try {
    const data = await loadContent();

    populateSidebar(data.sidebar);
    populateHeader(data.header);
    populateStats(data.stats);
    populatePerformance(data.performance);
    populateTickets(data.tickets);
    populateTasks(data.tasks);
    populateTrends(data.trends);
    document.getElementById("page-title").textContent = data.siteTitle;

    initializeChart();
    initializeTaskInteractions();
    initializeMobileMenu();
    initializeAccordionTracking();
  } catch (error) {
    console.error("Failed to load content:", error);
    document.getElementById("stats-grid").innerHTML =
      '<p class="text-danger text-center p-5">Error loading dashboard data.</p>';
  }
});

async function loadContent() {
  const response = await fetch("data/content.json");
  if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
  return await response.json();
}

function populateSidebar(sidebar) {
  document.getElementById("logo-text").textContent = sidebar.logo;

  const nav = document.getElementById("sidebar-nav");
  nav.innerHTML = "";
  sidebar.navItems.forEach(item => {
    const a = document.createElement("a");
    a.href = "#";
    a.className = `nav-item ${item.active ? "active" : ""}`;
    a.innerHTML = `<i class="${item.icon}"></i><span>${item.text}</span>`;
    nav.appendChild(a);
  });

  const footer = document.getElementById("sidebar-footer");
  footer.innerHTML = "";
  sidebar.footerItems.forEach(item => {
    const a = document.createElement("a");
    a.href = "#";
    a.className = "nav-item";
    a.innerHTML = `<i class="${item.icon}"></i><span>${item.text}</span>`;
    footer.appendChild(a);
  });
}

function populateHeader(header) {
  document.getElementById("header-title").textContent = header.title;
  document.getElementById("user-name").textContent = header.userName;
  document.getElementById("user-avatar").src = header.userAvatar;
}

function populateStats(stats) {
  const grid = document.getElementById("stats-grid");
  grid.innerHTML = "";
  stats.forEach(stat => {
    const article = document.createElement("article");
    article.className = `stat-card ${stat.active ? "stat-card-active" : ""}`;
    article.innerHTML = `
      <h2 class="stat-label">${stat.label}</h2>
      <p class="stat-value">${stat.value}</p>
      ${stat.active ? '<i class="bi bi-cursor-fill stat-cursor" aria-hidden="true"></i>' : ""}
    `;
    grid.appendChild(article);
  });
}

function populatePerformance(performance) {
  const list = document.getElementById("performance-list");
  list.innerHTML = "";
  performance.forEach((item, index) => {
    const div = document.createElement("div");
    div.className = `stat-item ${index === performance.length - 1 ? "stat-item-last" : ""}`;
    div.innerHTML = `<dt class="stat-item-label">${item.label}</dt><dd class="stat-item-value">${item.value}</dd>`;
    list.appendChild(div);
  });
}

function populateTickets(tickets) {
  document.getElementById("tickets-title").textContent = tickets.title;
  document.getElementById("tickets-subtitle").innerHTML = `Group: <span class="subtitle-bold">${tickets.subtitle.split(": ")[1]}</span>`;

  const list = document.getElementById("ticket-list");
  list.innerHTML = "";
  tickets.items.forEach((item, index) => {
    const li = document.createElement("li");
    li.className = `ticket-item ${index === tickets.items.length - 1 ? "ticket-item-last" : ""}`;
    li.innerHTML = `<span class="ticket-name">${item.name}</span><span class="ticket-number">${item.number}</span>`;
    list.appendChild(li);
  });
}

function populateTasks(tasks) {
  document.getElementById("tasks-title").textContent = tasks.title;
  document.getElementById("tasks-subtitle").textContent = tasks.subtitle;

  const list = document.getElementById("task-list");
  list.innerHTML = "";
  tasks.items.forEach((item, index) => {
    const li = document.createElement("li");
    li.className = `task-item ${index === tasks.items.length - 1 ? "task-item-last" : ""}`;
    li.innerHTML = `
      <div class="task-checkbox-wrapper">
        <input type="radio" class="task-radio" name="tasks" id="task${index + 1}" ${item.checked ? "checked" : ""} />
        <label for="task${index + 1}" class="task-label">${item.text}</label>
      </div>
      <span class="task-badge task-badge-${item.badge.toLowerCase().replace(" ", "-")}">${item.badge}</span>
    `;
    list.appendChild(li);
  });
}

function populateTrends(trends) {
  document.getElementById("trends-title").textContent = trends.title;
  document.getElementById("trends-time").textContent = trends.subtitle;
}

// YOUR 100% ORIGINAL CHART – NOW WITH FIXED TOOLTIP
function initializeChart() {
  const ctx = document.getElementById("trendsChart");
  if (!ctx) return;

  const todayData = [15,18,20,24,28,35,42,52,48,35,22,18,15,38,42,38,32,28,25,22,20,18,16];
  const yesterdayData = [12,14,16,18,20,22,24,26,28,26,24,22,20,18,17,16,15,14,13,12,11,10,9];

  const gradient1 = ctx.getContext("2d").createLinearGradient(0,0,0,254);
  gradient1.addColorStop(0,"rgba(63,81,181,0.08)");
  gradient1.addColorStop(1,"rgba(63,81,181,0.0)");

  const gradient2 = ctx.getContext("2d").createLinearGradient(0,0,0,254);
  gradient2.addColorStop(0,"rgba(200,200,210,0.05)");
  gradient2.addColorStop(1,"rgba(200,200,210,0.0)");

  new Chart(ctx, {
    type: "line",
    data: {
      labels: Array.from({length: 23}, (_,i) => i.toString()),
      datasets: [
        {
          label: "Today",
          data: todayData,
          borderColor: "#5b7cff",
          backgroundColor: gradient1,
          borderWidth: 2.5,
          fill: true,
          tension: 0.45,
          pointRadius: 0,
          pointHoverRadius: 10,
          pointHoverBackgroundColor: "#5b7cff",
          pointHoverBorderColor: "#ffffff",
          pointHoverBorderWidth: 3,
        },
        {
          label: "Yesterday",
          data: yesterdayData,
          borderColor: "#d0d2de",
          backgroundColor: gradient2,
          borderWidth: 2,
          fill: true,
          tension: 0.45,
          pointRadius: 0,
          pointHoverRadius: 8,
          pointHoverBackgroundColor: "#d0d2de",
          pointHoverBorderColor: "#ffffff",
          pointHoverBorderWidth: 2,
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: "rgba(0,0,0,0.8)",
          padding: 10,
          borderColor: "#dfe0eb",
          borderWidth: 1,
          titleColor: "#fff",
          bodyColor: "#fff",
          titleFont: { size: 13, weight: "600", family: "Mulish" },
          bodyFont: { size: 12, family: "Mulish" },
          displayColors: false,
          caretSize: 6,
          caretPadding: 8,
          callbacks: {
            title: (tooltipItems) => {
              return `${tooltipItems[0].parsed.y} visitors`;
            },
            label: () => ""
          }
        }
      },
      scales: {
        y: { ticks: { color: "#9FA2B4", font: { family: "Mulish", size: 11 } }, grid: { display: false }, border: { display: false } },
        x: { ticks: { color: "#9FA2B4", font: { family: "Mulish", size: 11 }, padding: 8 }, grid: { display: false }, border: { display: false } }
      },
      animation: { duration: 800, easing: "easeInOutCubic" },
      layout: { padding: { top: 20, right: 45, bottom: 20, left: 20 } }
    }
  });
}

// Rest of your original functions (unchanged)
function initializeTaskInteractions() {
  const taskInput = document.getElementById("taskInput");
  const addBtn = document.querySelector(".task-add-btn");

  const addTask = (text) => {
    const list = document.getElementById("task-list");
    const index = list.children.length + 1;
    const li = document.createElement("li");
    li.className = "task-item";
    li.innerHTML = `
      <div class="task-checkbox-wrapper">
        <input type="radio" class="task-radio" name="tasks" id="task${index}" />
        <label for="task${index}" class="task-label">${text}</label>
      </div>
      <span class="task-badge task-badge-new">NEW</span>
    `;
    list.appendChild(li);
  };

  document.querySelector(".task-create")?.addEventListener("submit", e => {
    e.preventDefault();
    if (taskInput.value.trim()) {
      addTask(taskInput.value.trim());
      taskInput.value = "";
    }
  });

  taskInput?.addEventListener("keypress", e => {
    if (e.key === "Enter" && e.target.value.trim()) {
      addTask(e.target.value.trim());
      e.target.value = "";
    }
  });

  addBtn?.addEventListener("click", () => {
    if (taskInput.value.trim()) {
      addTask(taskInput.value.trim());
      taskInput.value = "";
    }
  });
}

function initializeMobileMenu() {
  if (window.innerWidth <= 768 && !document.querySelector(".mobile-menu-toggle")) {
    const btn = document.createElement("button");
    btn.className = "mobile-menu-toggle";
    btn.innerHTML = '<i class="bi bi-list"></i>';
    btn.onclick = toggleSidebar;
    document.querySelector(".content-header h1").before(btn);
  }
}

function toggleSidebar() {
  document.querySelector(".sidebar").classList.toggle("active");
}

function initializeAccordionTracking() {
  const acc = document.getElementById("ticketsAccordion");
  if (acc) {
    acc.addEventListener("shown.bs.collapse", () => console.log("Unresolved tickets expanded"));
    acc.addEventListener("hidden.bs.collapse", () => console.log("Unresolved tickets collapsed"));
  }
}

window.addEventListener("resize", () => {
  if (window.innerWidth > 768) document.querySelector(".sidebar")?.classList.remove("active");
  initializeMobileMenu();
});