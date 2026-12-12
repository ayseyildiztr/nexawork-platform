const STORAGE_KEY = "nexawork-state";

const defaultMembers = [
    { id: 1, name: "Ayşe Yıldız", email: "ayse@nexawork.com", department: "Yazılım", role: "Admin", initials: "AY" },
    { id: 2, name: "Emre Mert", email: "emre@nexawork.com", department: "Tasarım", role: "Takım Lideri", initials: "EM" },
    { id: 3, name: "Zeynep Kaya", email: "zeynep@nexawork.com", department: "Pazarlama", role: "Üye", initials: "ZK" },
    { id: 4, name: "Can Demir", email: "can@nexawork.com", department: "Yazılım", role: "Üye", initials: "CD" },
    { id: 5, name: "Elif Arslan", email: "elif@nexawork.com", department: "İnsan Kaynakları", role: "Üye", initials: "EA" }
];

const defaultTasks = [
    { id: 1, title: "Yeni kullanıcı akışını tasarla", description: "Kayıt ve giriş ekranları için yeni kullanıcı deneyimini hazırla.", assigneeId: 2, status: "progress", priority: "high", due: "2026-12-15" },
    { id: 2, title: "API performansını iyileştir", description: "Listeleme sorgularını incele ve gecikme süresini azalt.", assigneeId: 4, status: "todo", priority: "high", due: "2026-12-18" },
    { id: 3, title: "Aralık kampanya içeriği", description: "Sosyal medya kanallarına uygun kampanya görsellerini hazırla.", assigneeId: 3, status: "review", priority: "medium", due: "2026-12-14" },
    { id: 4, title: "Çalışan yetki tablosu", description: "Rol bazlı erişim kurallarını netleştir ve belgele.", assigneeId: 1, status: "done", priority: "medium", due: "2026-12-10" },
    { id: 5, title: "Mobil bildirim mesajları", description: "Bildirim metinlerini kısalt ve ürün diline uyarlamanı tamamla.", assigneeId: 5, status: "todo", priority: "low", due: "2026-12-20" },
    { id: 6, title: "Bileşen kütüphanesini güncelle", description: "Yeni renk ve tipografi kurallarını ortak bileşenlere uygula.", assigneeId: 2, status: "progress", priority: "medium", due: "2026-12-16" }
];

let state = loadState();
let activeConversation = 2;

function loadState() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        if (saved && Array.isArray(saved.members) && Array.isArray(saved.tasks)) {
            return saved;
        }
    } catch (error) {
        console.warn("NexaWork verisi okunamadı:", error);
    }
    return {
        members: defaultMembers,
        tasks: defaultTasks,
        messages: {
            2: [
                { mine: false, text: "Merhaba! Yeni kullanıcı akışı tasarımı hazır mı?", time: "09:42" },
                { mine: true, text: "Merhaba Emre, bugün akışları kontrol edip gönderiyorum.", time: "09:45" },
                { mine: false, text: "Harika, çok teşekkürler.", time: "09:46" }
            ],
            3: [
                { mine: false, text: "Kampanya görsellerine son kontrolleri yapabilir misin?", time: "Dün" }
            ],
            4: [
                { mine: true, text: "API optimizasyonu için ölçüm notlarını paylaşacağım.", time: "Dün" }
            ]
        },
        activities: [
            { memberId: 2, text: "<strong>Emre Mert</strong> bir göreve yorum yaptı", time: "12 dk önce" },
            { memberId: 4, text: "<strong>Can Demir</strong> görev durumunu güncelledi", time: "38 dk önce" },
            { memberId: 3, text: "<strong>Zeynep Kaya</strong> kampanya dosyasını yükledi", time: "1 sa önce" }
        ],
        theme: "light"
    };
}

function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function initials(name) {
    return name.split(" ").map(part => part[0]).join("").slice(0, 2).toUpperCase();
}

function memberById(id) {
    return state.members.find(member => member.id === Number(id)) || state.members[0];
}

function statusLabel(status) {
    return { todo: "Bekliyor", progress: "Devam Ediyor", review: "İncelemede", done: "Tamamlandı" }[status] || status;
}

function formatDate(dateString) {
    if (!dateString) return "Tarih yok";
    return new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short" }).format(new Date(`${dateString}T12:00:00`));
}

function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove("show"), 2600);
}

document.getElementById("login-form").addEventListener("submit", event => {
    event.preventDefault();
    enterApp();
});

document.getElementById("demo-login").addEventListener("click", enterApp);

function enterApp() {
    document.getElementById("login-screen").classList.add("hidden");
    document.getElementById("app").classList.remove("hidden");
    document.body.classList.toggle("dark", state.theme === "dark");
    renderAll();
}

document.getElementById("logout-button").addEventListener("click", () => {
    document.getElementById("app").classList.add("hidden");
    document.getElementById("login-screen").classList.remove("hidden");
});

document.querySelectorAll(".nav-item").forEach(button => {
    button.addEventListener("click", () => switchView(button.dataset.view));
});

document.querySelectorAll("[data-go-to]").forEach(button => {
    button.addEventListener("click", () => switchView(button.dataset.goTo));
});

function switchView(viewName) {
    document.querySelectorAll(".nav-item").forEach(button => button.classList.toggle("active", button.dataset.view === viewName));
    document.querySelectorAll(".view").forEach(view => view.classList.remove("active-view"));
    document.getElementById(`${viewName}-view`).classList.add("active-view");

    const titles = { dashboard: "Genel Bakış", tasks: "Görevler", team: "Ekibim", messages: "Mesajlar" };
    document.getElementById("page-title").textContent = titles[viewName];
    document.getElementById("page-eyebrow").textContent = viewName === "dashboard"
        ? new Intl.DateTimeFormat("tr-TR", { weekday: "long", day: "numeric", month: "long" }).format(new Date())
        : "NexaWork Çalışma Alanı";
}

document.getElementById("theme-button").addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    document.body.classList.toggle("dark", state.theme === "dark");
    saveState();
});

function renderAll() {
    renderStats();
    renderRecentTasks();
    renderActivities();
    renderTasks();
    renderTeam();
    renderConversations();
    renderChat();
    populateAssigneeSelect();
    renderSidebarUser();
}

function renderSidebarUser() {
    const user = memberById(1);
    document.getElementById("sidebar-avatar").textContent = user.initials;
    document.getElementById("sidebar-name").textContent = user.name;
    document.getElementById("sidebar-role").textContent = user.role;
}

function renderStats() {
    document.getElementById("total-task-count").textContent = state.tasks.length;
    document.getElementById("progress-task-count").textContent = state.tasks.filter(task => task.status === "progress").length;
    document.getElementById("done-task-count").textContent = state.tasks.filter(task => task.status === "done").length;
    document.getElementById("team-count").textContent = state.members.length;
}

function renderRecentTasks() {
    const container = document.getElementById("recent-task-list");
    container.innerHTML = state.tasks.slice(0, 5).map(task => {
        const assignee = memberById(task.assigneeId);
        return `<article class="recent-task">
            <span class="priority-line ${task.priority}"></span>
            <div class="recent-task-info"><strong>${escapeHtml(task.title)}</strong><span>${escapeHtml(assignee.name)} · ${formatDate(task.due)}</span></div>
            <span class="status-pill ${task.status}">${statusLabel(task.status)}</span>
        </article>`;
    }).join("");
}

function renderActivities() {
    document.getElementById("activity-list").innerHTML = state.activities.map(activity => {
        const member = memberById(activity.memberId);
        return `<article class="activity-item"><div class="avatar">${member.initials}</div><div><p>${activity.text}</p><small>${activity.time}</small></div></article>`;
    }).join("");
}

function renderTasks() {
    const search = document.getElementById("task-search").value.toLowerCase();
    const statusFilter = document.getElementById("status-filter").value;
    const statuses = ["todo", "progress", "review", "done"];

    statuses.forEach(status => {
        const tasks = state.tasks.filter(task =>
            task.status === status &&
            (statusFilter === "all" || task.status === statusFilter) &&
            (task.title.toLowerCase().includes(search) || task.description.toLowerCase().includes(search))
        );
        document.getElementById(`${status}-list`).innerHTML = tasks.length
            ? tasks.map(taskCardTemplate).join("")
            : '<div class="empty-column">Bu sütunda görev yok</div>';
        document.getElementById(`${status}-count`).textContent = tasks.length;
    });
    bindDragEvents();
}

function taskCardTemplate(task) {
    const assignee = memberById(task.assigneeId);
    return `<article class="task-card" draggable="true" data-task-id="${task.id}">
        <div class="task-card-header"><span class="priority-badge ${task.priority}">${task.priority === "high" ? "Yüksek" : task.priority === "medium" ? "Orta" : "Düşük"}</span></div>
        <h3>${escapeHtml(task.title)}</h3>
        <p>${escapeHtml(task.description)}</p>
        <div class="task-card-footer">
            <div class="task-assignee"><div class="avatar">${assignee.initials}</div><span>${escapeHtml(assignee.name)}</span></div>
            <span class="due-date">◷ ${formatDate(task.due)}</span>
        </div>
    </article>`;
}

document.getElementById("task-search").addEventListener("input", renderTasks);
document.getElementById("status-filter").addEventListener("change", renderTasks);

function bindDragEvents() {
    document.querySelectorAll(".task-card").forEach(card => {
        card.addEventListener("dragstart", () => card.classList.add("dragging"));
        card.addEventListener("dragend", () => card.classList.remove("dragging"));
    });
    document.querySelectorAll(".task-column").forEach(column => {
        column.addEventListener("dragover", event => event.preventDefault());
        column.addEventListener("drop", event => {
            event.preventDefault();
            const dragging = document.querySelector(".task-card.dragging");
            if (!dragging) return;
            const task = state.tasks.find(item => item.id === Number(dragging.dataset.taskId));
            const newStatus = column.id.replace("-list", "");
            if (task && task.status !== newStatus) {
                task.status = newStatus;
                state.activities.unshift({ memberId: 1, text: `<strong>${escapeHtml(memberById(1).name)}</strong> "${escapeHtml(task.title)}" görevini taşıdı`, time: "Şimdi" });
                saveState();
                renderAll();
                showToast(`Görev ${statusLabel(newStatus)} durumuna taşındı`);
            }
        });
    });
}

function renderTeam() {
    const search = document.getElementById("member-search").value.toLowerCase();
    const members = state.members.filter(member =>
        member.name.toLowerCase().includes(search) ||
        member.department.toLowerCase().includes(search) ||
        member.role.toLowerCase().includes(search)
    );
    document.getElementById("team-grid").innerHTML = members.map(member => {
        const taskCount = state.tasks.filter(task => task.assigneeId === member.id).length;
        const doneCount = state.tasks.filter(task => task.assigneeId === member.id && task.status === "done").length;
        return `<article class="team-card">
            <div class="avatar">${member.initials}</div>
            <h3>${escapeHtml(member.name)}</h3>
            <p>${escapeHtml(member.department)} · ${escapeHtml(member.role)}</p>
            <div class="team-meta"><div><strong>${taskCount}</strong><span>Görev</span></div><div><strong>${doneCount}</strong><span>Tamamlanan</span></div></div>
        </article>`;
    }).join("");
}

document.getElementById("member-search").addEventListener("input", renderTeam);

function renderConversations() {
    const ids = state.members.map(member => member.id).filter(id => state.messages[id]);
    document.getElementById("conversation-items").innerHTML = ids.map(id => {
        const member = memberById(id);
        const messages = state.messages[id];
        const last = messages[messages.length - 1];
        return `<button class="conversation ${activeConversation === id ? "active" : ""}" data-conversation-id="${id}">
            <div class="avatar">${member.initials}</div>
            <div><strong>${escapeHtml(member.name)}</strong><span>${escapeHtml(last.text)}</span></div>
            <small>${last.time}</small>
        </button>`;
    }).join("");
    document.querySelectorAll(".conversation").forEach(button => {
        button.addEventListener("click", () => {
            activeConversation = Number(button.dataset.conversationId);
            renderConversations();
            renderChat();
        });
    });
}

function renderChat() {
    const member = memberById(activeConversation);
    document.getElementById("chat-avatar").textContent = member.initials;
    document.getElementById("chat-name").textContent = member.name;
    const container = document.getElementById("chat-messages");
    container.innerHTML = (state.messages[activeConversation] || []).map(message =>
        `<article class="chat-message ${message.mine ? "mine" : ""}"><p>${escapeHtml(message.text)}</p><small>${message.time}</small></article>`
    ).join("");
    container.scrollTop = container.scrollHeight;
}

document.getElementById("chat-form").addEventListener("submit", event => {
    event.preventDefault();
    const input = document.getElementById("chat-input");
    const text = input.value.trim();
    if (!text) return;
    state.messages[activeConversation] = state.messages[activeConversation] || [];
    state.messages[activeConversation].push({ mine: true, text, time: "Şimdi" });
    input.value = "";
    saveState();
    renderConversations();
    renderChat();
});

document.getElementById("new-chat-button").addEventListener("click", () => {
    switchView("team");
    showToast("Mesaj göndermek için Ekibim ekranından bir çalışan seçin");
});

const taskModal = document.getElementById("task-modal");
document.getElementById("new-task-button").addEventListener("click", () => taskModal.showModal());

function populateAssigneeSelect() {
    document.getElementById("task-assignee").innerHTML = state.members.map(member =>
        `<option value="${member.id}">${escapeHtml(member.name)} - ${escapeHtml(member.department)}</option>`
    ).join("");
}

document.getElementById("task-form").addEventListener("submit", event => {
    event.preventDefault();
    const title = document.getElementById("task-title").value.trim();
    if (!title) return;
    const task = {
        id: Date.now(),
        title,
        description: document.getElementById("task-description").value.trim() || "Açıklama eklenmedi.",
        assigneeId: Number(document.getElementById("task-assignee").value),
        status: document.getElementById("task-status").value,
        priority: document.getElementById("task-priority").value,
        due: document.getElementById("task-due").value
    };
    state.tasks.unshift(task);
    state.activities.unshift({ memberId: 1, text: `<strong>${escapeHtml(memberById(1).name)}</strong> "${escapeHtml(task.title)}" görevini oluşturdu`, time: "Şimdi" });
    saveState();
    event.target.reset();
    taskModal.close();
    renderAll();
    switchView("tasks");
    showToast("Görev oluşturuldu");
});

const memberModal = document.getElementById("member-modal");
document.getElementById("add-member-button").addEventListener("click", () => memberModal.showModal());

document.getElementById("member-form").addEventListener("submit", event => {
    event.preventDefault();
    const name = document.getElementById("member-name").value.trim();
    if (!name) return;
    const member = {
        id: Date.now(),
        name,
        email: document.getElementById("member-email").value.trim(),
        department: document.getElementById("member-department").value,
        role: document.getElementById("member-role").value,
        initials: initials(name)
    };
    state.members.push(member);
    state.messages[member.id] = [{ mine: false, text: "Merhaba, çalışma alanına hoş geldin!", time: "Şimdi" }];
    saveState();
    event.target.reset();
    memberModal.close();
    renderAll();
    showToast(`${member.name} ekibe eklendi`);
});

document.querySelectorAll("[data-close-modal]").forEach(button => {
    button.addEventListener("click", () => button.closest("dialog").close());
});

document.getElementById("notification-button").addEventListener("click", () => showToast("Yeni bildiriminiz yok"));

function escapeHtml(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}
