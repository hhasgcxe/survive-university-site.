const user = API.user();
if (!user || user.role === 'user') {
  location.href = '/login.html';
}

document.getElementById('logoutBtn').onclick = (e) => {
  e.preventDefault();
  API.clearAuth();
  location.href = '/';
};

document.querySelectorAll('.tab').forEach(tab => {
  tab.onclick = () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    document.querySelectorAll('.tab-content').forEach(c => c.style.display = 'none');
    document.getElementById('tab-' + tab.dataset.tab).style.display = '';
  };
});

const isAdmin = user.role === 'admin';
const isPm = user.role === 'pm';
const isTeam = ['admin', 'pm', 'analyst', 'designer', 'developer', 'tester'].includes(user.role);

if (isAdmin) {
  document.getElementById('analyticsLink').style.display = '';
  document.getElementById('tabBtnUsers').style.display = '';
  document.getElementById('tabBtnDevs').style.display = '';
  document.getElementById('tabBtnGallery').style.display = '';
  
  // Для админа первая вкладка - Пользователи
  document.getElementById('tabBtnUsers').click();
} else {
  // Для ПМа и команды первая вкладка - Разделы
  document.getElementById('tabBtnSections').click();
}

if (isTeam && !isAdmin && !isPm) {
  // Скрываем этапы для рядовых членов команды
  document.getElementById('tabBtnStages').style.display = 'none';
}

const roleNames = {
  'user': 'Пользователь',
  'pm': 'Проект-менеджер',
  'analyst': 'Аналитик',
  'designer': 'Проектировщик',
  'developer': 'Разработчик',
  'tester': 'Тестировщик',
  'admin': 'Администратор'
};

if (isAdmin) {
  async function loadUsers() {
    const users = await API.get('/admin/users');
    document.querySelector('#usersTable tbody').innerHTML = users.map(u => `
      <tr>
        <td>${u.id}</td>
        <td>${u.username}</td>
        <td>
          <select onchange="changeRole(${u.id}, this.value)">
            ${Object.entries(roleNames).map(([val, name]) => 
              `<option value="${val}" ${u.role === val ? 'selected' : ''}>${name}</option>`
            ).join('')}
          </select>
        </td>
        <td>${new Date(u.created_at).toLocaleDateString('ru-RU')}</td>
        <td><button class="btn" onclick="deleteUser(${u.id})">Удалить</button></td>
      </tr>
    `).join('');
  }

  window.changeRole = async (id, role) => {
    await API.put('/admin/users/' + id + '/role', { role });
    loadUsers();
  };

  window.deleteUser = async (id) => {
    if (!confirm('Удалить пользователя?')) return;
    await API.del('/admin/users/' + id);
    loadUsers();
  };
  
  loadUsers();
}

if (isAdmin || isPm) {
  async function loadStagesAdmin() {
    const list = await API.get('/admin/stages');
    
    document.getElementById('stagesAdmin').innerHTML = list.map(s => {
      // Если это ПМ, он не может менять название и описание
      const titleHtml = isAdmin 
        ? `<input value="${s.title}" onchange="updateStage(${s.id}, 'title', this.value)" style="width:100%;padding:8px;margin-top:6px;background:#12142c;color:#e9e9f5;border:1px solid rgba(255,255,255,.1);border-radius:6px">`
        : `<div style="padding:8px; margin-top:6px; background:rgba(255,255,255,0.05); border-radius:6px; color:var(--muted);">${s.title}</div>`;

      const descHtml = isAdmin
        ? `<textarea onchange="updateStage(${s.id}, 'description', this.value)">${s.description || ''}</textarea>`
        : `<div style="padding:8px; background:rgba(255,255,255,0.05); border-radius:6px; color:var(--muted); font-size:14px; min-height:60px;">${s.description || 'Нет описания'}</div>`;

      return `
        <div class="card" style="margin-bottom:12px">
          <label>Название
            ${titleHtml}
          </label>
          <label style="display:block;margin-top:8px">Статус
            <select onchange="updateStage(${s.id}, 'status', this.value)">
              <option value="planned" ${s.status === 'planned' ? 'selected' : ''}>Запланировано</option>
              <option value="in_progress" ${s.status === 'in_progress' ? 'selected' : ''}>В работе</option>
              <option value="done" ${s.status === 'done' ? 'selected' : ''}>Завершено</option>
            </select>
          </label>
          <label style="display:block;margin-top:8px">Описание
            ${descHtml}
          </label>
        </div>
      `;
    }).join('');
  }

  window.updateStage = async (id, field, value) => {
    const all = await API.get('/admin/stages');
    const s = all.find(x => x.id === id);
    const updated = { ...s, [field]: value };
    await API.put('/admin/stages/' + id, updated);
    loadStagesAdmin();
  };
  
  loadStagesAdmin();
}

if (isAdmin) {
  async function loadDevs() {
    const list = await API.get('/admin/developers');
    document.getElementById('devList').innerHTML = list.map(d => `
      <div class="card" style="margin-bottom:12px">
        <strong>${d.last_name} ${d.first_name}</strong> - ${d.role}
        <p>Группа: ${d.group_name}</p>
        <button class="btn" style="margin-top:8px" onclick="deleteDev(${d.id})">Удалить</button>
      </div>
    `).join('');
  }

  window.deleteDev = async (id) => {
    if (!confirm('Удалить участника?')) return;
    await API.del('/admin/developers/' + id);
    loadDevs();
  };

  document.getElementById('devForm').onsubmit = async (e) => {
    e.preventDefault();
    await API.post('/admin/developers', {
      last_name: document.getElementById('devLastName').value,
      first_name: document.getElementById('devFirstName').value,
      group_name: document.getElementById('devGroup').value,
      role: document.getElementById('devRole').value
    });
    e.target.reset();
    loadDevs();
  };
  
  loadDevs();
}

if (isAdmin) {
  async function loadGallery() {
    const list = await API.get('/admin/gallery');
    document.getElementById('galleryList').innerHTML = list.map(img => `
      <div style="position:relative; width:200px;">
        <img src="/api/public/gallery/image/${img.id}" style="width:100%; border-radius:8px; margin-bottom: 6px;">
        <p style="font-size:12px; color:var(--muted); text-align:center;">${img.caption || 'Без подписи'}</p>
        <button class="btn" style="position:absolute; top:5px; right:5px; padding:4px 8px; font-size:12px; background:var(--accent-2);" onclick="deleteGallery(${img.id})">Удалить</button>
      </div>
    `).join('');
  }

  window.deleteGallery = async (id) => {
    if (!confirm('Удалить изображение?')) return;
    await API.del('/admin/gallery/' + id);
    loadGallery();
  };

  document.getElementById('galleryForm').onsubmit = async (e) => {
    e.preventDefault();
    const fileInput = document.getElementById('galleryInput');
    const caption = document.getElementById('galleryCaption').value;
    if (!fileInput.files.length) return;
    
    const formData = new FormData();
    formData.append('image', fileInput.files[0]);
    formData.append('caption', caption);
    
    try {
      const res = await fetch('/api/admin/gallery', {
        method: 'post',
        headers: { 'Authorization': 'Bearer ' + API.token() },
        body: formData
      });
      if (!res.ok) throw new Error('Ошибка загрузки');
      e.target.reset();
      loadGallery();
    } catch (err) {
      alert(err.message);
    }
  };
  
  loadGallery();
}

if (isTeam) {
  async function loadTeamSections() {
    const sections = await API.get('/team/my-sections');
    const container = document.getElementById('sectionsContainer');
    
    if (sections.length === 0) {
      container.innerHTML = '<p>У вас нет доступных разделов.</p>';
      return;
    }

    let html = '';
    for (const sec of sections) {
      const data = await API.get('/team/content/' + sec.id);
      
      const filesHtml = data.files.length > 0 
        ? data.files.map(f => `
            <div style="display:flex; justify-content:space-between; margin-bottom: 8px; background: rgba(0,0,0,0.2); padding: 8px; border-radius: 6px;">
              <span>${f.title}</span>
              <button class="btn" style="padding: 4px 10px; font-size:12px; background:var(--accent-2);" onclick="deleteTeamFile(${f.id}, ${sec.id})">Удалить</button>
            </div>
          `).join('')
        : '<p class="muted" style="font-size:14px;">Файлов нет.</p>';

      const entriesHtml = data.entries.length > 0
        ? data.entries.map(e => `
            <div style="display:flex; justify-content:space-between; margin-bottom: 8px; background: rgba(0,0,0,0.2); padding: 8px; border-radius: 6px;">
              <div>
                <span style="color:var(--accent); font-size:12px;">${new Date(e.entry_date).toLocaleDateString('ru-RU')} - ${e.author}</span>
                <p style="font-size:14px;">${e.text}</p>
              </div>
              <div style="display:flex; flex-direction:column; gap:4px;">
                <button class="btn" style="padding: 4px 10px; font-size:12px;" onclick="editTeamEntry(${e.id}, '${e.text}', '${e.entry_date}')">Ред.</button>
                <button class="btn" style="padding: 4px 10px; font-size:12px; background:var(--accent-2);" onclick="deleteTeamEntry(${e.id})">Удалить</button>
              </div>
            </div>
          `).join('')
        : '<p class="muted" style="font-size:14px;">Записей нет.</p>';

      html += `
        <div class="card" style="margin-bottom: 30px;">
          <h2>${sec.name}</h2>
          
          <div style="margin-top: 20px;">
            <h4>Файлы</h4>
            <form onsubmit="uploadTeamFile(event, ${sec.id})" class="inline-form" style="margin-top:10px;">
              <input type="text" placeholder="Название файла" id="title-${sec.id}" required>
              <input type="file" id="file-${sec.id}" required>
              <button class="btn" type="submit">Загрузить</button>
            </form>
            <div style="margin-top: 16px;">${filesHtml}</div>
          </div>

          <div style="margin-top: 30px;">
            <h4>Дневник</h4>
            <form onsubmit="addTeamEntry(event, ${sec.id})" class="inline-form" style="margin-top:10px; align-items:flex-start;">
              <input type="date" id="date-${sec.id}" required>
              <textarea id="text-${sec.id}" placeholder="Что было сделано?" style="width:300px; min-height:40px;" required></textarea>
              <button class="btn" type="submit">Добавить</button>
            </form>
            <div style="margin-top: 16px;">${entriesHtml}</div>
          </div>
        </div>
      `;
    }
    container.innerHTML = html;
  }

  window.uploadTeamFile = async (e, sectionId) => {
    e.preventDefault();
    const title = document.getElementById('title-' + sectionId).value;
    const fileInput = document.getElementById('file-' + sectionId);
    
    if (!fileInput.files.length) return;
    
    const formData = new FormData();
    formData.append('file', fileInput.files[0]);
    formData.append('section_id', sectionId);
    formData.append('title', title);
    
    try {
      const res = await fetch('/api/team/files', {
        method: 'post',
        headers: { 'Authorization': 'Bearer ' + API.token() },
        body: formData
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Ошибка');
      }
      loadTeamSections();
    } catch (err) {
      alert(err.message);
    }
  };

  window.deleteTeamFile = async (id) => {
    if (!confirm('Удалить файл?')) return;
    await API.del('/team/files/' + id);
    loadTeamSections();
  };

  window.addTeamEntry = async (e, sectionId) => {
    e.preventDefault();
    const date = document.getElementById('date-' + sectionId).value;
    const text = document.getElementById('text-' + sectionId).value;
    
    try {
      await API.post('/team/entries', {
        section_id: sectionId,
        text,
        entry_date: date
      });
      loadTeamSections();
    } catch (err) {
      alert(err.message);
    }
  };

  // Функция редактирования записи
  window.editTeamEntry = async (id, oldText, oldDate) => {
    const newText = prompt('Изменить текст записи:', oldText);
    if (newText === null) return;
    
    const newDate = prompt('Изменить дату (YYYY-MM-DD):', oldDate.split('T')[0]);
    if (newDate === null) return;

    try {
      await API.put('/team/entries/' + id, {
        text: newText,
        entry_date: newDate
      });
      loadTeamSections();
    } catch (err) {
      alert(err.message);
    }
  };

  window.deleteTeamEntry = async (id) => {
    if (!confirm('Удалить запись?')) return;
    await API.del('/team/entries/' + id);
    loadTeamSections();
  };
  
  loadTeamSections();
}






