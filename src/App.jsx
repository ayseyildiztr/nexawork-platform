import { useEffect, useState } from "react";

const STORAGE_KEY = "nexawork-react-state";

const initialMembers = [
  { id: 1, name: "Ayşe Yıldız", department: "Yazılım", role: "Admin", initials: "AY" },
  { id: 2, name: "Emre Mert", department: "Tasarım", role: "Takım Lideri", initials: "EM" },
  { id: 3, name: "Zeynep Kaya", department: "Pazarlama", role: "Üye", initials: "ZK" },
  { id: 4, name: "Can Demir", department: "Yazılım", role: "Üye", initials: "CD" },
  { id: 5, name: "Elif Arslan", department: "İnsan Kaynakları", role: "Üye", initials: "EA" }
];

const initialTasks = [
  { id: 1, title: "Yeni kullanıcı akışını tasarla", description: "Kayıt ve giriş ekranları için kullanıcı deneyimini hazırla.", assigneeId: 2, status: "progress", priority: "high", due: "2026-12-15" },
  { id: 2, title: "API performansını iyileştir", description: "Listeleme sorgularını incele ve gecikme süresini azalt.", assigneeId: 4, status: "todo", priority: "high", due: "2026-12-18" },
  { id: 3, title: "Aralık kampanya içeriği", description: "Sosyal medya kanallarına uygun kampanya görsellerini hazırla.", assigneeId: 3, status: "review", priority: "medium", due: "2026-12-14" },
  { id: 4, title: "Çalışan yetki tablosu", description: "Rol bazlı erişim kurallarını netleştir ve belgele.", assigneeId: 1, status: "done", priority: "medium", due: "2026-12-10" },
  { id: 5, title: "Mobil bildirim mesajları", description: "Bildirim metinlerini kısalt ve ürün diline uyarlamanı tamamla.", assigneeId: 5, status: "todo", priority: "low", due: "2026-12-20" },
  { id: 6, title: "Bileşen kütüphanesini güncelle", description: "Yeni renk ve tipografi kurallarını ortak bileşenlere uygula.", assigneeId: 2, status: "progress", priority: "medium", due: "2026-12-16" }
];

const initialMessages = {
  2: [
    { mine: false, text: "Merhaba! Yeni kullanıcı akışı tasarımı hazır mı?", time: "09:42" },
    { mine: true, text: "Merhaba Emre, bugün akışları kontrol edip gönderiyorum.", time: "09:45" },
    { mine: false, text: "Harika, çok teşekkürler.", time: "09:46" }
  ],
  3: [{ mine: false, text: "Kampanya görsellerine son kontrolleri yapabilir misin?", time: "Dün" }],
  4: [{ mine: true, text: "API optimizasyonu için ölçüm notlarını paylaşacağım.", time: "Dün" }]
};

const statusLabels = { todo: "Bekliyor", progress: "Devam Ediyor", review: "İncelemede", done: "Tamamlandı" };

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved?.members && saved?.tasks) return saved;
  } catch {
    // Kullanılabilir varsayılan veriye geç.
  }
  return {
    members: initialMembers,
    tasks: initialTasks,
    messages: initialMessages,
    theme: "light",
    activities: [
      { memberId: 2, text: "bir göreve yorum yaptı", time: "12 dk önce" },
      { memberId: 4, text: "görev durumunu güncelledi", time: "38 dk önce" },
      { memberId: 3, text: "kampanya dosyasını yükledi", time: "1 sa önce" }
    ]
  };
}

function formatDate(date) {
  if (!date) return "Tarih yok";
  return new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short" }).format(new Date(`${date}T12:00:00`));
}

function App() {
  const [state, setState] = useState(loadState);
  const [loggedIn, setLoggedIn] = useState(false);
  const [view, setView] = useState("dashboard");
  const [activeConversation, setActiveConversation] = useState(2);
  const [taskSearch, setTaskSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [memberSearch, setMemberSearch] = useState("");
  const [taskModal, setTaskModal] = useState(false);
  const [memberModal, setMemberModal] = useState(false);
  const [toast, setToast] = useState("");
  const [chatDraft, setChatDraft] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    document.body.classList.toggle("dark", state.theme === "dark");
  }, [state.theme]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const memberById = id => state.members.find(member => member.id === Number(id)) || state.members[0];

  const switchView = nextView => setView(nextView);

  const handleLogin = event => {
    event.preventDefault();
    setLoggedIn(true);
  };

  const addTask = event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = form.get("title").trim();
    if (!title) return;
    const task = {
      id: Date.now(),
      title,
      description: form.get("description").trim() || "Açıklama eklenmedi.",
      assigneeId: Number(form.get("assigneeId")),
      status: form.get("status"),
      priority: form.get("priority"),
      due: form.get("due")
    };
    setState(current => ({
      ...current,
      tasks: [task, ...current.tasks],
      activities: [{ memberId: 1, text: `"${task.title}" görevini oluşturdu`, time: "Şimdi" }, ...current.activities]
    }));
    event.currentTarget.reset();
    setTaskModal(false);
    setView("tasks");
    setToast("Görev oluşturuldu");
  };

  const addMember = event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = form.get("name").trim();
    if (!name) return;
    const id = Date.now();
    const member = {
      id,
      name,
      department: form.get("department"),
      role: form.get("role"),
      initials: name.split(" ").map(part => part[0]).join("").slice(0, 2).toUpperCase()
    };
    setState(current => ({
      ...current,
      members: [...current.members, member],
      messages: { ...current.messages, [id]: [{ mine: false, text: "Merhaba, çalışma alanına hoş geldin!", time: "Şimdi" }] }
    }));
    event.currentTarget.reset();
    setMemberModal(false);
    setToast(`${name} ekibe eklendi`);
  };

  const moveTask = (taskId, status) => {
    setState(current => {
      const task = current.tasks.find(item => item.id === taskId);
      if (!task || task.status === status) return current;
      return {
        ...current,
        tasks: current.tasks.map(item => item.id === taskId ? { ...item, status } : item),
        activities: [{ memberId: 1, text: `"${task.title}" görevini taşıdı`, time: "Şimdi" }, ...current.activities]
      };
    });
    setToast(`Görev ${statusLabels[status]} durumuna taşındı`);
  };

  const sendMessage = event => {
    event.preventDefault();
    const text = chatDraft.trim();
    if (!text) return;
    setState(current => ({
      ...current,
      messages: {
        ...current.messages,
        [activeConversation]: [...(current.messages[activeConversation] || []), { mine: true, text, time: "Şimdi" }]
      }
    }));
    setChatDraft("");
  };

  if (!loggedIn) {
    return (
      <section className="login-screen">
        <div className="login-brand">
          <img className="login-logo" src={`${import.meta.env.BASE_URL}assets/nexawork-logo.png`} alt="NexaWork - Modern Workplace Platform" />
          <p>Ekibinizin tüm işi tek yerde.</p>
        </div>
        <div className="login-card">
          <h2>Çalışma alanına giriş</h2>
          <p>Demo hesabıyla başlayın veya bilgilerinizi girin.</p>
          <form onSubmit={handleLogin}>
            <label htmlFor="login-email">E-posta</label>
            <input id="login-email" type="email" defaultValue="ayse@nexawork.com" required />
            <label htmlFor="login-password">Şifre</label>
            <input id="login-password" type="password" defaultValue="123456" required />
            <button className="primary-button" type="submit">Giriş Yap</button>
          </form>
          <button className="text-button" type="button" onClick={() => setLoggedIn(true)}>Demo oturumunu kullan</button>
        </div>
      </section>
    );
  }

  const filteredTasks = state.tasks.filter(task =>
    (statusFilter === "all" || task.status === statusFilter) &&
    `${task.title} ${task.description}`.toLowerCase().includes(taskSearch.toLowerCase())
  );
  const activeMember = memberById(activeConversation);
  const conversationIds = state.members.map(member => member.id).filter(id => state.messages[id]);

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <img className="sidebar-logo" src={`${import.meta.env.BASE_URL}assets/nexawork-app-icon.png`} alt="" />
          <span>NexaWork</span>
        </div>
        <nav className="main-nav" aria-label="Ana menü">
          {[
            ["dashboard", "⌂", "Genel Bakış"],
            ["tasks", "✓", "Görevler"],
            ["team", "♙", "Ekibim"],
            ["messages", "◫", "Mesajlar"]
          ].map(([name, icon, label]) => (
            <button key={name} className={`nav-item ${view === name ? "active" : ""}`} onClick={() => switchView(name)}>
              <span className="nav-icon">{icon}</span><span>{label}</span>
              {name === "messages" && <span className="nav-badge">2</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-user">
          <div className="avatar">AY</div>
          <div className="sidebar-user-info"><strong>Ayşe Yıldız</strong><span>Admin</span></div>
          <button className="icon-button" title="Çıkış yap" onClick={() => setLoggedIn(false)}>↪</button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="page-eyebrow">{view === "dashboard" ? "NexaWork Genel Bakış" : "NexaWork Çalışma Alanı"}</p>
            <h1>{({ dashboard: "Genel Bakış", tasks: "Görevler", team: "Ekibim", messages: "Mesajlar" })[view]}</h1>
          </div>
          <div className="topbar-actions">
            <button className="icon-button" title="Temayı değiştir" onClick={() => setState(current => ({ ...current, theme: current.theme === "dark" ? "light" : "dark" }))}>◐</button>
            <button className="icon-button notification-button" title="Bildirimler" onClick={() => setToast("Yeni bildiriminiz yok")}>♢<span /></button>
            <button className="primary-button" onClick={() => setTaskModal(true)}><span>＋</span> Yeni Görev</button>
          </div>
        </header>

        {view === "dashboard" && (
          <section className="view active-view">
            <div className="stats-grid">
              <StatCard icon="✓" style="purple" label="Toplam Görev" value={state.tasks.length} note="Bu hafta" />
              <StatCard icon="◷" style="blue" label="Devam Eden" value={state.tasks.filter(task => task.status === "progress").length} note="Aktif" />
              <StatCard icon="✓" style="green" label="Tamamlanan" value={state.tasks.filter(task => task.status === "done").length} note="Bu ay" />
              <StatCard icon="♙" style="orange" label="Ekip Üyesi" value={state.members.length} note="Aktif" />
            </div>
            <div className="dashboard-grid">
              <article className="panel">
                <div className="panel-header"><div><p className="panel-kicker">Çalışma durumu</p><h2>Görev Özeti</h2></div><button className="link-button" onClick={() => setView("tasks")}>Tümünü Gör →</button></div>
                <div className="recent-task-list">
                  {state.tasks.slice(0, 5).map(task => (
                    <article className="recent-task" key={task.id}>
                      <span className={`priority-line ${task.priority}`} />
                      <div className="recent-task-info"><strong>{task.title}</strong><span>{memberById(task.assigneeId).name} · {formatDate(task.due)}</span></div>
                      <span className={`status-pill ${task.status}`}>{statusLabels[task.status]}</span>
                    </article>
                  ))}
                </div>
              </article>
              <article className="panel">
                <div className="panel-header"><div><p className="panel-kicker">Son hareketler</p><h2>Aktivite</h2></div></div>
                <div className="activity-list">
                  {state.activities.slice(0, 5).map((activity, index) => {
                    const member = memberById(activity.memberId);
                    return <article className="activity-item" key={`${activity.time}-${index}`}><div className="avatar">{member.initials}</div><div><p><strong>{member.name}</strong> {activity.text}</p><small>{activity.time}</small></div></article>;
                  })}
                </div>
              </article>
            </div>
          </section>
        )}

        {view === "tasks" && (
          <section className="view active-view">
            <div className="view-toolbar">
              <div className="search-box"><span>⌕</span><input type="search" value={taskSearch} onChange={event => setTaskSearch(event.target.value)} placeholder="Görev ara..." /></div>
              <select value={statusFilter} onChange={event => setStatusFilter(event.target.value)} aria-label="Durum filtresi">
                <option value="all">Tüm Durumlar</option><option value="todo">Bekliyor</option><option value="progress">Devam Ediyor</option><option value="review">İncelemede</option><option value="done">Tamamlandı</option>
              </select>
            </div>
            <div className="kanban-board">
              {["todo", "progress", "review", "done"].map(status => (
                <KanbanColumn
                  key={status}
                  status={status}
                  tasks={filteredTasks.filter(task => task.status === status)}
                  memberById={memberById}
                  onDropTask={moveTask}
                />
              ))}
            </div>
          </section>
        )}

        {view === "team" && (
          <section className="view active-view">
            <div className="view-toolbar">
              <div className="search-box"><span>⌕</span><input type="search" value={memberSearch} onChange={event => setMemberSearch(event.target.value)} placeholder="Çalışan ara..." /></div>
              <button className="secondary-button" onClick={() => setMemberModal(true)}>＋ Çalışan Ekle</button>
            </div>
            <div className="team-grid">
              {state.members.filter(member => `${member.name} ${member.department} ${member.role}`.toLowerCase().includes(memberSearch.toLowerCase())).map(member => (
                <article className="team-card" key={member.id}>
                  <div className="avatar">{member.initials}</div><h3>{member.name}</h3><p>{member.department} · {member.role}</p>
                  <div className="team-meta">
                    <div><strong>{state.tasks.filter(task => task.assigneeId === member.id).length}</strong><span>Görev</span></div>
                    <div><strong>{state.tasks.filter(task => task.assigneeId === member.id && task.status === "done").length}</strong><span>Tamamlanan</span></div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {view === "messages" && (
          <section className="view messages-view active-view">
            <aside className="conversation-list">
              <div className="conversation-header"><h2>Mesajlar</h2><button className="icon-button" onClick={() => setView("team")}>＋</button></div>
              <div className="conversation-items">
                {conversationIds.map(id => {
                  const member = memberById(id);
                  const messages = state.messages[id];
                  const last = messages[messages.length - 1];
                  return (
                    <button className={`conversation ${activeConversation === id ? "active" : ""}`} key={id} onClick={() => setActiveConversation(id)}>
                      <div className="avatar">{member.initials}</div><div><strong>{member.name}</strong><span>{last.text}</span></div><small>{last.time}</small>
                    </button>
                  );
                })}
              </div>
            </aside>
            <section className="chat-panel">
              <header className="chat-header"><div className="avatar">{activeMember.initials}</div><div><strong>{activeMember.name}</strong><span>Çevrimiçi</span></div></header>
              <div className="chat-messages">
                {(state.messages[activeConversation] || []).map((message, index) => (
                  <article className={`chat-message ${message.mine ? "mine" : ""}`} key={index}><p>{message.text}</p><small>{message.time}</small></article>
                ))}
              </div>
              <form className="chat-form" onSubmit={sendMessage}>
                <button type="button" className="icon-button">＋</button>
                <input value={chatDraft} onChange={event => setChatDraft(event.target.value)} placeholder="Bir mesaj yazın..." />
                <button className="send-button" type="submit">➤</button>
              </form>
            </section>
          </section>
        )}
      </main>

      {taskModal && (
        <div className="modal-backdrop" onMouseDown={event => event.target === event.currentTarget && setTaskModal(false)}>
          <form className="modal" onSubmit={addTask}>
            <div className="modal-header"><div><p className="panel-kicker">Yeni görev oluştur</p><h2>Görev Detayı</h2></div><button type="button" className="modal-close" onClick={() => setTaskModal(false)}>×</button></div>
            <div className="form-grid">
              <label className="full-width">Görev başlığı<input name="title" required placeholder="Örn. Landing page tasarımı" /></label>
              <label className="full-width">Açıklama<textarea name="description" rows="3" placeholder="Görev hakkında kısa not" /></label>
              <label>Kişi atayın<select name="assigneeId">{state.members.map(member => <option value={member.id} key={member.id}>{member.name} - {member.department}</option>)}</select></label>
              <label>Durum<select name="status"><option value="todo">Bekliyor</option><option value="progress">Devam Ediyor</option><option value="review">İncelemede</option><option value="done">Tamamlandı</option></select></label>
              <label>Öncelik<select name="priority"><option value="low">Düşük</option><option value="medium">Orta</option><option value="high">Yüksek</option></select></label>
              <label>Son tarih<input name="due" type="date" /></label>
            </div>
            <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setTaskModal(false)}>İptal</button><button type="submit" className="primary-button">Görevi Oluştur</button></div>
          </form>
        </div>
      )}

      {memberModal && (
        <div className="modal-backdrop" onMouseDown={event => event.target === event.currentTarget && setMemberModal(false)}>
          <form className="modal" onSubmit={addMember}>
            <div className="modal-header"><div><p className="panel-kicker">Yeni ekip üyesi</p><h2>Çalışan Ekle</h2></div><button type="button" className="modal-close" onClick={() => setMemberModal(false)}>×</button></div>
            <div className="form-grid">
              <label>Ad Soyad<input name="name" required placeholder="Ad Soyad" /></label>
              <label>E-posta<input name="email" type="email" required placeholder="isim@nexawork.com" /></label>
              <label>Departman<select name="department"><option>Tasarım</option><option>Yazılım</option><option>Pazarlama</option><option>İnsan Kaynakları</option></select></label>
              <label>Rol<select name="role"><option>Üye</option><option>Takım Lideri</option><option>Admin</option></select></label>
            </div>
            <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setMemberModal(false)}>İptal</button><button type="submit" className="primary-button">Çalışan Ekle</button></div>
          </form>
        </div>
      )}
      <div className={`toast ${toast ? "show" : ""}`} role="status">{toast}</div>
    </div>
  );
}

function StatCard({ icon, style, label, value, note }) {
  return (
    <article className="stat-card">
      <div className={`stat-icon ${style}`}>{icon}</div>
      <div><span>{label}</span><strong>{value}</strong></div>
      <small>{note}</small>
    </article>
  );
}

function KanbanColumn({ status, tasks, memberById, onDropTask }) {
  const dots = { todo: "gray", progress: "blue", review: "orange", done: "green" };
  return (
    <section
      className="kanban-column"
      onDragOver={event => event.preventDefault()}
      onDrop={event => {
        event.preventDefault();
        const taskId = Number(event.dataTransfer.getData("text/plain"));
        if (taskId) onDropTask(taskId, status);
      }}
    >
      <header><div><span className={`status-dot ${dots[status]}`} /><h2>{statusLabels[status]}</h2></div><span className="count-chip">{tasks.length}</span></header>
      <div className="task-column">
        {tasks.length ? tasks.map(task => {
          const assignee = memberById(task.assigneeId);
          return (
            <article className="task-card" draggable key={task.id} onDragStart={event => event.dataTransfer.setData("text/plain", String(task.id))}>
              <div className="task-card-header"><span className={`priority-badge ${task.priority}`}>{task.priority === "high" ? "Yüksek" : task.priority === "medium" ? "Orta" : "Düşük"}</span></div>
              <h3>{task.title}</h3><p>{task.description}</p>
              <div className="task-card-footer"><div className="task-assignee"><div className="avatar">{assignee.initials}</div><span>{assignee.name}</span></div><span className="due-date">◷ {formatDate(task.due)}</span></div>
            </article>
          );
        }) : <div className="empty-column">Bu sütunda görev yok</div>}
      </div>
    </section>
  );
}

export default App;
