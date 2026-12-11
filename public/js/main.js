function statusLabel(s) {
  return { done: 'Завершено', in_progress: 'В работе', planned: 'Запланировано' }[s] || s;
}

async function loadProject() {
  try {
    const data = await API.get('/public/project');

    document.getElementById('projectName').textContent = data.name;
    document.getElementById('projectPurpose').textContent = data.purpose;
    document.getElementById('aboutText').textContent = data.about;

    if (data.gallery && data.gallery.length > 0) {
      const slider = document.getElementById('gallerySlider');
      slider.style.display = 'flex';
      slider.innerHTML = data.gallery.map(img => `
        <div class="slide">
          <img src="/api/public/gallery/image/${img.id}" alt="${img.caption || img.filename}">
          ${img.caption ? `<div class="slide-caption">${img.caption}</div>` : ''}
        </div>
      `).join('');
    }

    document.getElementById('techList').innerHTML = data.technologies
      .map(t => `<li>${t}</li>`).join('');

    document.getElementById('teamList').innerHTML = data.developers.map(d => `
      <div class="card">
        <h3>${d.last_name} ${d.first_name}</h3>
        <div class="role">${d.role} (Группа: ${d.group_name})</div>
      </div>
    `).join('') || '<p>Участники пока не добавлены.</p>';

    document.getElementById('stagesList').innerHTML = data.stages.map(s => `
      <div class="stage ${s.status}">
        <div class="stage-num">${s.number}</div>
        <div class="stage-body">
          <h3>${s.title}</h3>
          <p>${s.description || ''}</p>
          <span class="badge">${statusLabel(s.status)}</span>
        </div>
      </div>
    `).join('');

    const sectionsHtml = data.sections.map(sec => {
      const secFiles = data.files.filter(f => f.section_id === sec.id);
      const secEntries = data.entries.filter(e => e.section_id === sec.id);
      
      const filesHtml = secFiles.length > 0 
        ? secFiles.map(f => `
            <div style="display:flex; justify-content:space-between; align-items: center; margin-bottom: 8px; padding: 8px; background: rgba(255,255,255,0.05); border-radius: 6px;">
              <span>${f.title}</span>
              <a href="/api/public/files/download/${f.id}" class="btn" style="padding: 4px 10px; font-size: 12px;">Скачать</a>
            </div>
          `).join('')
        : '<p class="muted" style="font-size: 14px;">Файлов пока нет.</p>';

      // Убрали вывод автора записи
      const entriesHtml = secEntries.length > 0
        ? secEntries.map(e => `
            <div class="diary-card">
              <div class="diary-date">${new Date(e.entry_date).toLocaleDateString('ru-RU')}</div>
              <div class="diary-text">${e.text}</div>
            </div>
          `).join('')
        : '<p class="muted" style="font-size: 14px;">Записей пока нет.</p>';

      return `
        <div class="card" style="margin-bottom: 30px;">
          <h3 style="margin-bottom: 16px;">${sec.name}</h3>
          
          <div style="margin-bottom: 24px;">
            <h4 style="margin-bottom: 12px; color: var(--muted);">Файлы</h4>
            ${filesHtml}
          </div>

          <div>
            <h4 style="margin-bottom: 12px; color: var(--muted);">Дневник</h4>
            <div class="diary-slider">
              ${entriesHtml}
            </div>
          </div>
        </div>
      `;
    }).join('');
    
    document.getElementById('sectionsList').innerHTML = sectionsHtml || '<p>Разделы не настроены.</p>';

  } catch (e) {
    console.error('Ошибка загрузки проекта:', e);
  }
}

function updateNav() {
  const user = API.user();
  const loginLink = document.getElementById('loginLink');
  const adminLink = document.getElementById('adminLink');
  const logoutBtn = document.getElementById('logoutBtn');

  if (user) {
    loginLink.style.display = 'none';
    logoutBtn.style.display = '';
    if (user.role !== 'user') adminLink.style.display = '';
  } else {
    loginLink.style.display = '';
    logoutBtn.style.display = 'none';
    adminLink.style.display = 'none';
  }
  logoutBtn.onclick = (e) => {
    e.preventDefault();
    API.clearAuth();
    location.reload();
  };
}

document.querySelectorAll('.nav a[href^="#"]').forEach(link => {
  link.addEventListener('click', () => {
    const anchor = link.getAttribute('href').substring(1);
    if(anchor) API.post('/analytics/anchor', { anchor }).catch(() => {});
  });
});

API.post('/analytics/visit', { path: location.pathname }).catch(() => {});

loadProject();
updateNav();

