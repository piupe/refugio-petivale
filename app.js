(function () {
  const STORAGE_KEY = 'refugio_petivale_state_v2';
  const LEGACY_KEY = 'refugio_local_state_v1';

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function loadStore() {
    const base = deepClone(window.REFUGIO_DEFAULTS);
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_KEY);
      if (!raw) return base;
      const saved = JSON.parse(raw);
      const merged = {
        ...base,
        ...saved,
        appName: saved.appName && saved.appName !== 'Refugio' ? saved.appName : base.appName,
        clinical: { ...base.clinical, ...(saved.clinical || {}) },
        codes: { ...base.codes, ...(saved.codes || {}) },
        contacts: Array.isArray(saved.contacts) && saved.contacts.length
          ? saved.contacts.map((c, idx) => {
              const oldGeneric = /^Persona de confianza [123]$/.test(c.label || '');
              return oldGeneric ? { ...c, label: base.contacts[idx]?.label || c.label } : c;
            })
          : base.contacts,
        careBox: Array.isArray(saved.careBox) && saved.careBox.length ? saved.careBox : base.careBox,
        friendCards: Array.isArray(saved.friendCards) && saved.friendCards.length ? saved.friendCards : base.friendCards,
        bodyLogs: Array.isArray(saved.bodyLogs) ? saved.bodyLogs : [],
        pendingIdeas: Array.isArray(saved.pendingIdeas) ? saved.pendingIdeas : [],
        conflictLogs: Array.isArray(saved.conflictLogs) ? saved.conflictLogs : [],
        triggerDates: Array.isArray(saved.triggerDates) ? saved.triggerDates : [],
        afterLogs: Array.isArray(saved.afterLogs) ? saved.afterLogs : [],
        dailyChecks: saved.dailyChecks && saved.dailyChecks.date === todayKey()
          ? saved.dailyChecks
          : { date: todayKey(), done: [] },
        weeklyCareDone: Array.isArray(saved.weeklyCareDone) ? saved.weeklyCareDone : []
      };
      return merged;
    } catch (_) {
      return base;
    }
  }

  let store = loadStore();

  function saveStore() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch (_) {
      showToast('No se pudo guardar en este navegador.');
    }
  }

  const runtime = {
    view: 'home',
    friendIndex: 0,
    // Temporizador urgencia 15 min
    urgTotal: 900,
    urgLeft: 900,
    urgRunning: false,
    urgInterval: null,
    // Temporizador bloque de duelo
    griefMinutes: 20,
    griefLeft: 1200,
    griefRunning: false,
    griefInterval: null,
    // Temporizador 60 seg volver al presente
    fbLeft: 60,
    fbRunning: false,
    fbInterval: null,
    // Temporizador 30 min dosificador de energia
    focusTotal: 1800,
    focusLeft: 1800,
    focusRunning: false,
    focusInterval: null,
    // Respiracion guiada
    breathRunning: false,
    breathTimeout: null,
    // Saturacion
    satChecks: { calor: false, ruido: false, gente: false, preguntas: false },
    satTab: 'desborde',
    // Cuerpo
    bodyLevel: 3,
    bodySelected: new Set(),
    // Conflicto y rabia
    rageTotal: 1200,
    rageLeft: 1200,
    rageRunning: false,
    rageInterval: null,
    rageTriggers: new Set(),
    confFact: '',
    confImpact: '',
    confRequest: '',
    confClose: '',
    confObs: '',
    confWound: '',
    pauseTime: 'mañana a las 18:00',
    eventSignal: 'Tocarte el brazo dos veces o mandar un punto (.) por WhatsApp',
    eventLimit: '2 horas máximo',
    // Contacto seleccionado para WhatsApp
    selectedContactIdx: 0
  };

  function clearActiveTimers() {
    if (runtime.urgInterval) { clearInterval(runtime.urgInterval); runtime.urgInterval = null; runtime.urgRunning = false; }
    if (runtime.griefInterval) { clearInterval(runtime.griefInterval); runtime.griefInterval = null; runtime.griefRunning = false; }
    if (runtime.fbInterval) { clearInterval(runtime.fbInterval); runtime.fbInterval = null; runtime.fbRunning = false; }
    if (runtime.focusInterval) { clearInterval(runtime.focusInterval); runtime.focusInterval = null; runtime.focusRunning = false; }
    if (runtime.rageInterval) { clearInterval(runtime.rageInterval); runtime.rageInterval = null; runtime.rageRunning = false; }
    if (runtime.breathTimeout) { clearTimeout(runtime.breathTimeout); runtime.breathTimeout = null; runtime.breathRunning = false; }
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fmtTime(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function cleanPhone(raw) {
    return String(raw || '').replace(/[^\d]/g, '');
  }

  function buildWhatsAppUrl(phone, text) {
    const digits = cleanPhone(phone);
    const encoded = encodeURIComponent(text);
    return digits ? `https://wa.me/${digits}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      showToast('Texto copiado.');
    } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('Texto copiado.');
    }
  }

  // Modo noche automatico entre 21:00 y 07:00
  function initTheme() {
    const pref = localStorage.getItem('refugio_petivale_theme');
    const hour = new Date().getHours();
    const isNight = hour >= 21 || hour < 7;
    applyTheme(pref || (isNight ? 'dark' : 'light'), false);
  }

  function applyTheme(theme, persist = true) {
    document.documentElement.setAttribute('data-theme', theme);
    const label = document.getElementById('theme-label');
    if (label) label.textContent = theme === 'dark' ? 'Día' : 'Noche';
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', theme === 'dark' ? '#161215' : '#EF7EAA');
    if (persist) localStorage.setItem('refugio_petivale_theme', theme);
  }

  function syncAppName() {
    const name = store.appName && store.appName.trim() ? store.appName.trim() : 'Refugio Petivale';
    const display = document.getElementById('app-title-display');
    if (display) display.textContent = name;
    document.title = name;
  }

  function setBottomNavActive(view) {
    const mapView = ['saturacion', 'duelo', 'conflicto', 'apatia'].includes(view) ? 'home' : view;
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === mapView);
    });
  }

  function navigate(view) {
    clearActiveTimers();
    runtime.view = view;
    setBottomNavActive(view);
    render();
    window.scrollTo({ top: 0, behavior: 'auto' });
    const main = document.getElementById('app-main');
    if (main) main.focus({ preventScroll: true });
  }

  // ===================== VISTAS =====================

  function renderHome() {
    const cardText = store.friendCards[runtime.friendIndex % Math.max(store.friendCards.length, 1)] || '';
    const pendingCount = store.pendingIdeas.length;

    return `
      <div class="stack">
        <div class="view-header">
          <h1 class="view-title">¿Qué está pasando ahora?</h1>
          <p class="view-sub">No hace falta ponerle nombre a lo que sientes. Elige la opción que más se parezca a este minuto.</p>
        </div>

        <div class="entry-list">
          <button class="entry-btn tone-urgent" data-go="urgencia" type="button">
            <span class="entry-indicator" aria-hidden="true"></span>
            <span>
              <span class="entry-title">Urgencia: quiero cortar el dolor YA o hacerme daño</span>
              <span class="entry-desc">Temporizador de 15 min, cambio físico sin daño y acceso directo a tu red cercana.</span>
            </span>
          </button>

          <button class="entry-btn tone-warm" data-go="saturacion" type="button">
            <span class="entry-indicator" aria-hidden="true"></span>
            <span>
              <span class="entry-title">Saturación: calor, ruido, gente, cabeza colapsada o demasiada energía</span>
              <span class="entry-desc">Bajar estímulos primero, respiración guiada, dosificador y pausa de 24 horas.</span>
            </span>
          </button>

          <button class="entry-btn tone-plum" data-go="duelo" type="button">
            <span class="entry-indicator" aria-hidden="true"></span>
            <span>
              <span class="entry-title">Duelo, recuerdo que duele o sensación de «sentirme chiquita»</span>
              <span class="entry-desc">Bloque acotado con alarma, ancla de 60 seg al presente y fechas sensibles.</span>
            </span>
          </button>

          <button class="entry-btn tone-slate" data-go="conflicto" type="button">
            <span class="entry-indicator" aria-hidden="true"></span>
            <span>
              <span class="entry-title">Pelea, rabia al tope, sensación de rechazo o junta difícil</span>
              <span class="entry-desc">Freno físico de rabia (20 min), guion de pausa, hechos vs. herida vieja y mensaje en 4 pasos.</span>
            </span>
          </button>

          <button class="entry-btn tone-sage" data-go="apatia" type="button">
            <span class="entry-indicator" aria-hidden="true"></span>
            <span>
              <span class="entry-title">No puedo salir de la cama, cabeza dura conmigo o sin ganas</span>
              <span class="entry-desc">Elegir 1 sola acción pequeña, freno a la autocrítica y efecto rebote.</span>
            </span>
          </button>
        </div>

        <div class="card card-pink">
          <div class="row-between">
            <h2 class="section-title">Recordatorio directo</h2>
            <button id="btn-next-card" class="pill-soft" type="button">Otra tarjeta</button>
          </div>
          <p style="margin-top: 6px; font-size: 0.94rem;">${escapeHtml(cardText)}</p>
        </div>

        ${pendingCount > 0 ? `
          <div class="card card-warm">
            <div class="row-between">
              <div>
                <h2 class="section-title">Decisiones estacionadas 24h (${pendingCount})</h2>
                <p class="small-note">Compras o decisiones que dejaste en pausa para mirar en calma.</p>
              </div>
              <button class="btn" data-go="calma" type="button">Revisar</button>
            </div>
          </div>
        ` : ''}

        <div class="card">
          <h2 class="section-title">Espacio privado, solo en tu teléfono</h2>
          <p class="small-note">Tus contactos, códigos, tarjetas y registros nunca se suben a internet. Puedes ajustar todo a tu estilo en <strong>En calma</strong>.</p>
        </div>
      </div>
    `;
  }

  function renderUrgencia() {
    const pct = Math.round(((runtime.urgTotal - runtime.urgLeft) / runtime.urgTotal) * 100);
    const contactOptions = store.contacts
      .map((c, i) => `<option value="${i}" ${runtime.selectedContactIdx === i ? 'selected' : ''}>${escapeHtml(c.label)}${c.phone ? '' : ' (sin número aún)'}</option>`)
      .join('');

    const selectedContact = store.contacts[runtime.selectedContactIdx] || { label: '', phone: '' };
    const waOrange = buildWhatsAppUrl(selectedContact.phone, store.codes.orange);
    const waRed = buildWhatsAppUrl(selectedContact.phone, store.codes.red);

    return `
      <div class="stack">
        <div class="view-header">
          <button class="back-btn" data-go="home" type="button">← Volver</button>
          <h1 class="view-title">Urgencia — Regla de los 15 minutos</h1>
          <p class="view-sub">No resuelvas nada ahora. Solo atraviesa este pico físico sin lastimarte.</p>
        </div>

        <div class="card card-urgent">
          <h2 class="section-title">1. Frena el impulso y cambia de lugar (minuto 0–1)</h2>
          <ul class="list-clean">
            <li>Para las manos y sal de la pieza o del lugar donde haya objetos con los que puedas cortarte o hacerte daño.</li>
            <li>Siéntate en el suelo o apóyate contra una pared e inicia los 15 minutos.</li>
          </ul>

          <div class="timer-box" style="margin-top: 12px;">
            <div id="urg-readout" class="timer-readout urgent">${fmtTime(runtime.urgLeft)}</div>
            <div class="progress-track">
              <div id="urg-bar" class="progress-fill urgent" style="width: ${pct}%;"></div>
            </div>
            <div class="btn-row" style="justify-content: center; margin-top: 4px;">
              <button id="btn-urg-toggle" class="btn btn-urgent" type="button">${runtime.urgRunning ? 'Pausar' : 'Iniciar 15 min'}</button>
              <button id="btn-urg-reset" class="btn" type="button">Reiniciar</button>
            </div>
            <p class="small-note">La mayoría de las urgencias bajan si logras sostener esta ventana física.</p>
          </div>
        </div>

        <div class="card">
          <h2 class="section-title">2. Cambio físico rápido sin daño (min 1–12)</h2>
          <p class="small-note">Elige 1 o 2 acciones físicas concretas para cortar la intensidad sin lastimarte:</p>
          <div class="check-list">
            ${store.fastBodyOptions.map((opt) => `
              <label class="check-item">
                <input type="checkbox">
                <span>
                  <strong>${escapeHtml(opt.title)}</strong><br>
                  <span class="small-note">${escapeHtml(opt.desc)}</span>
                </span>
              </label>
            `).join('')}
          </div>
        </div>

        <div class="card card-pink">
          <h2 class="section-title">3. Pedir ayuda sin tener que explicar nada</h2>
          <p class="small-note">Si el malestar sigue en 4 o 5, manda un código en 1 toque por WhatsApp:</p>

          <div class="field">
            <label for="urg-contact-select">Enviar a:</label>
            <select id="urg-contact-select" class="select">${contactOptions}</select>
          </div>

          <div class="btn-row">
            <a id="link-wa-orange" class="btn btn-warm btn-block" href="${waOrange}" target="_blank" rel="noopener">
              Enviar Código Naranja (distracción concreta, cero consejos)
            </a>
            <a id="link-wa-red" class="btn btn-urgent btn-block" href="${waRed}" target="_blank" rel="noopener">
              Enviar Código Rojo (no estoy segura sola ahora)
            </a>
          </div>

          <div class="btn-row">
            <button id="btn-copy-orange" class="btn" type="button">Copiar Naranja</button>
            <button id="btn-copy-red" class="btn" type="button">Copiar Rojo</button>
            <button class="btn" data-go="calma" type="button">Configurar números</button>
          </div>
        </div>

        <details class="fold-card" open>
          <summary>4. Medicación y tu red cercana (Mamá, Esposo, Amigo/a)</summary>
          <div class="fold-body">
            <p class="small-note">
              En medio de una crisis no tomes pastillas extra por tu cuenta ni botes tus remedios de golpe (cortarlos de golpe empeora la angustia). Si necesitas apoyo ahora, escribe o llama directo a alguien de los tuyos:
            </p>
            <div class="stack" style="gap: 8px; margin-top: 12px;">
              ${store.contacts.map((c) => {
                const digits = cleanPhone(c.phone);
                const waDirect = buildWhatsAppUrl(c.phone, 'Hola, estoy pasando un momento difícil ahora. ¿Puedes acompañarme un rato?');
                return `
                  <div class="item-row row-between" style="flex-wrap: wrap;">
                    <div>
                      <strong style="font-size: 0.92rem;">${escapeHtml(c.label)}</strong>
                      <div class="small-note">${digits ? escapeHtml(c.phone) : 'Sin número guardado todavía'}</div>
                    </div>
                    <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                      <a class="btn btn-primary" style="min-height: 38px; padding: 6px 13px; font-size: 0.82rem;" href="${waDirect}" target="_blank" rel="noopener">WhatsApp</a>
                      ${digits ? `<a class="btn" style="min-height: 38px; padding: 6px 13px; font-size: 0.82rem;" href="tel:+${digits}">Llamar</a>` : ''}
                    </div>
                  </div>
                `;
              }).join('')}
              ${store.clinical.psychologistPhone ? `
                <div class="item-row row-between" style="flex-wrap: wrap;">
                  <strong style="font-size: 0.9rem;">${escapeHtml(store.clinical.psychologistName)}</strong>
                  <a class="btn" style="min-height: 38px; padding: 6px 13px; font-size: 0.82rem;" href="tel:${cleanPhone(store.clinical.psychologistPhone)}">Llamar</a>
                </div>
              ` : ''}
              ${store.clinical.psychiatristPhone ? `
                <div class="item-row row-between" style="flex-wrap: wrap;">
                  <strong style="font-size: 0.9rem;">${escapeHtml(store.clinical.psychiatristName)}</strong>
                  <a class="btn" style="min-height: 38px; padding: 6px 13px; font-size: 0.82rem;" href="tel:${cleanPhone(store.clinical.psychiatristPhone)}">Llamar</a>
                </div>
              ` : ''}
            </div>
            <div class="btn-row">
              <button class="btn" data-go="calma" type="button">Guardar o editar teléfonos</button>
            </div>
            <p class="small-note" style="margin-top: 10px;">
              Si nadie de tu círculo puede contestar en este minuto, en Chile también existe la línea gratuita y confidencial <a href="tel:*4141" style="color: var(--pink-deep); font-weight: 700;">*4141</a> (24 horas).
            </p>
          </div>
        </details>
      </div>
    `;
  }

  function renderSaturacion() {
    const anyEnv = Object.values(runtime.satChecks).some(Boolean);
    const guide = store.statesGuide[runtime.satTab];
    const fPct = Math.round(((runtime.focusTotal - runtime.focusLeft) / runtime.focusTotal) * 100);

    return `
      <div class="stack">
        <div class="view-header">
          <button class="back-btn" data-go="home" type="button">← Volver</button>
          <h1 class="view-title">Saturación, sobrecarga y respiración guiada</h1>
          <p class="view-sub">Primero baja lo de afuera y regula el cuerpo. Pensar y decidir queda para después.</p>
        </div>

        <div class="card ${anyEnv ? 'card-pink' : ''}">
          <h2 class="section-title">1. Chequeo rápido de entorno (15 segundos)</h2>
          <p class="small-note">Marca lo que te esté saturando ahora mismo:</p>
          <div class="chip-grid">
            <button class="chip ${runtime.satChecks.calor ? 'selected' : ''}" data-sat-env="calor" type="button">Hay calor</button>
            <button class="chip ${runtime.satChecks.ruido ? 'selected' : ''}" data-sat-env="ruido" type="button">Ruido o luz fuerte</button>
            <button class="chip ${runtime.satChecks.gente ? 'selected' : ''}" data-sat-env="gente" type="button">Mucha gente</button>
            <button class="chip ${runtime.satChecks.preguntas ? 'selected' : ''}" data-sat-env="preguntas" type="button">Muchas preguntas a la vez</button>
          </div>

          ${anyEnv ? `
            <div class="preview-box" style="margin-top: 12px; border-style: solid; border-color: var(--pink-brand);">
              <strong>Haz esto ANTES de respirar o conversar:</strong>
              1) Ponte audífonos o sal a un lugar fresco y silencioso.
              2) Baja la luz y sácate zapatos o ropa que apriete.
              3) Agua fría en nuca y muñecas.
              4) Corta las preguntas: «Necesito 20 minutos en silencio para bajar revoluciones».
            </div>
          ` : ''}
        </div>

        <div class="card">
          <h2 class="section-title">2. Respiración mecánica en 2 tiempos (6 ciclos)</h2>
          <p class="small-note">Sin meditación abstracta: dos inhalaciones por la nariz y una exhalación larga por la boca.</p>
          <div class="breath-stage">
            <div id="breath-orb" class="breath-orb">Listo</div>
            <p id="breath-text" style="font-weight: 700; font-size: 0.94rem;">Toca iniciar para seguir el ritmo visual</p>
            <p id="breath-cycles" class="small-note">Ciclo 0 de 6</p>
            <div class="btn-row" style="justify-content: center; margin-top: 0;">
              <button id="btn-breath-toggle" class="btn btn-primary" type="button">Iniciar 6 ciclos</button>
            </div>
          </div>
        </div>

        <details class="fold-card" open>
          <summary>3. Qué está pasando: Pánico vs. Desborde vs. Apagón</summary>
          <div class="fold-body">
            <div class="seg-tabs">
              <button class="seg-btn ${runtime.satTab === 'panico' ? 'active' : ''}" data-sat-tab="panico" type="button">Pánico</button>
              <button class="seg-btn ${runtime.satTab === 'desborde' ? 'active' : ''}" data-sat-tab="desborde" type="button">Desborde</button>
              <button class="seg-btn ${runtime.satTab === 'apagon' ? 'active' : ''}" data-sat-tab="apagon" type="button">Apagón</button>
            </div>
            <div style="margin-top: 12px; display: flex; flex-direction: column; gap: 6px; font-size: 0.88rem;">
              <p><strong>Qué lo dispara:</strong> ${escapeHtml(guide.motor)}</p>
              <p><strong>Cómo se nota:</strong> ${escapeHtml(guide.signs)}</p>
              <p style="color: var(--sage);"><strong>Qué hacer ahora:</strong> ${escapeHtml(guide.doNow)}</p>
              <p style="color: var(--urgent);"><strong>Evitar ahora:</strong> ${escapeHtml(guide.avoid)}</p>
            </div>
          </div>
        </details>

        <details class="fold-card">
          <summary>4. Anclaje físico y frenar exceso de café</summary>
          <div class="fold-body">
            <div class="check-list" style="margin-top: 0;">
              <label class="check-item"><input type="checkbox"><span>Presionar firme las plantas de los pies contra el suelo (30 seg)</span></label>
              <label class="check-item"><input type="checkbox"><span>Empujar palmas entre sí con fuerza (30 seg) o apoyar peso en espalda/hombros</span></label>
              <label class="check-item"><input type="checkbox"><span>Tomar un vaso de agua (y frenar el café por hoy si ya llevas 2 o más)</span></label>
              <label class="check-item"><input type="checkbox"><span>Comer algo simple si llevas más de 4 horas sin alimento</span></label>
            </div>
          </div>
        </details>

        <details class="fold-card card-warm">
          <summary>5. Cuando tienes demasiada energía (dosificar en bloques de 30 min)</summary>
          <div class="fold-body">
            <p class="small-note">Si te dieron ganas de ordenar, pintar o trabajar hasta las 4 de la mañana, dosifícalo para no desplomarte 3 días después. Al sonar la alarma: agua, comida y evaluar si parar.</p>
            <div class="timer-box" style="margin-top: 10px;">
              <div id="focus-readout" class="timer-readout" style="font-size: 2.1rem;">${fmtTime(runtime.focusLeft)}</div>
              <div class="progress-track">
                <div id="focus-bar" class="progress-fill" style="width: ${fPct}%;"></div>
              </div>
              <div class="btn-row" style="justify-content: center; margin-top: 2px;">
                <button id="btn-focus-toggle" class="btn btn-primary" type="button">${runtime.focusRunning ? 'Pausar' : 'Iniciar bloque 30 min'}</button>
                <button id="btn-focus-reset" class="btn" type="button">Reiniciar</button>
              </div>
            </div>
          </div>
        </details>

        <details class="fold-card card-pink">
          <summary>6. Pausa de 24 horas (compras o decisiones por impulso)</summary>
          <div class="fold-body">
            <p class="small-note">¿Ganas de comprar algo para aliviar la ansiedad, cerrar un proyecto o mandar un mensaje definitivo? Estaciónalo aquí y revísalo mañana en calma:</p>
            <div class="field">
              <input id="input-idea-24h" class="input" type="text" placeholder="Ej: Comprar X / Cerrar tal cosa / Escribirle a...">
            </div>
            <div class="btn-row">
              <button id="btn-save-idea" class="btn btn-primary" type="button">Estacionar por 24 horas</button>
            </div>
          </div>
        </details>
      </div>
    `;
  }

  function renderDuelo() {
    const pct = Math.round(((runtime.griefMinutes * 60 - runtime.griefLeft) / (runtime.griefMinutes * 60)) * 100);
    const todayStr = new Date().toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

    return `
      <div class="stack">
        <div class="view-header">
          <button class="back-btn" data-go="home" type="button">← Volver</button>
          <h1 class="view-title">Duelo, recuerdos fuertes y volver al presente</h1>
          <p class="view-sub">Espacio acotado para la pena y salida concreta hacia el cuerpo y el presente.</p>
        </div>

        <div class="card card-plum">
          <h2 class="section-title">Permiso literal de hoy</h2>
          <p style="font-size: 0.92rem;">
            En días de duelo o disparadores de pérdida puedes sentir cansancio extremo, pesadez en el pecho, rabia, bloqueo mental o entumecimiento sin llorar. Todo eso es duelo válido. No tienes que fingir normalidad ni explicárselo a nadie hoy.
          </p>
        </div>

        <div class="card">
          <h2 class="section-title">1. Espacio acotado con alarma + volver al cuerpo</h2>
          <p class="small-note">Ponerle inicio y cierre a este momento evita quedarse atrapada horas en la rumiación.</p>
          <div class="chip-grid">
            ${[15, 20, 30].map((m) => `
              <button class="chip ${runtime.griefMinutes === m ? 'selected' : ''}" data-grief-min="${m}" type="button">${m} min</button>
            `).join('')}
          </div>

          <div class="timer-box" style="margin-top: 12px;">
            <div id="grief-readout" class="timer-readout">${fmtTime(runtime.griefLeft)}</div>
            <div class="progress-track">
              <div id="grief-bar" class="progress-fill" style="width: ${pct}%;"></div>
            </div>
            <div class="btn-row" style="justify-content: center; margin-top: 4px;">
              <button id="btn-grief-toggle" class="btn btn-primary" type="button">${runtime.griefRunning ? 'Pausar' : 'Iniciar bloque'}</button>
              <button id="btn-grief-reset" class="btn" type="button">Reiniciar</button>
            </div>
          </div>

          <div class="preview-box" style="margin-top: 12px;">
            <strong>Al sonar la alarma, pasa directo a 1 acción física concreta:</strong>
            • Ducha tibia  • Tomar agua y comer algo simple
            • Salir 10 min con tu mascota  • 30–45 min en algo tuyo que te absorba
          </div>
        </div>

        <details class="fold-card" open>
          <summary>2. Si un recuerdo te arrastra o te sientes «chiquita» (60 seg)</summary>
          <div class="fold-body">
            <p class="small-note">Mantén los ojos abiertos. Si te sientes desconectada usa frío o menta; si estás con miedo agudo toca una textura suave y bota el aire lento.</p>

            <div class="timer-box" style="margin-top: 10px;">
              <div id="fb-readout" class="timer-readout" style="font-size: 2rem;">${fmtTime(runtime.fbLeft)}</div>
              <div class="btn-row" style="justify-content: center; margin-top: 0;">
                <button id="btn-fb-toggle" class="btn btn-primary" type="button">${runtime.fbRunning ? 'Pausar' : 'Iniciar 60 seg'}</button>
                <button id="btn-fb-reset" class="btn" type="button">Reiniciar</button>
              </div>
            </div>

            <div class="preview-box">
              <strong>Lee en voz alta o susurro (4 hechos reales):</strong>
              1. Hoy es ${escapeHtml(todayStr)}.
              2. Estoy en esta habitación, con los pies apoyados en el suelo.
              3. Lo que me dolió antes ya ocurrió; en este minuto estoy en el presente.
              4. Mira y nombra 3 objetos de aquí: nombre, color, material y para qué sirve.
            </div>
            <p class="small-note" style="margin-top: 8px;"><strong>Chequeo rápido (¿bajó o subió?):</strong> Si al terminar los 60 seg el malestar subió, detén el ejercicio, baja la luz y toca <strong>Ayuda ya</strong>.</p>
          </div>
        </details>

        <details class="fold-card">
          <summary>3. Escudo comunicativo (copiar en 1 toque)</summary>
          <div class="fold-body">
            <p class="small-note">Úsalo cuando no tengas energía para responder ni dar explicaciones:</p>
            <div class="preview-box">${escapeHtml(store.codes.griefShield)}</div>
            <div class="btn-row">
              <button id="btn-copy-shield" class="btn btn-primary" type="button">Copiar mensaje</button>
              <a class="btn" href="${buildWhatsAppUrl('', store.codes.griefShield)}" target="_blank" rel="noopener">Abrir en WhatsApp</a>
            </div>
          </div>
        </details>

        <details class="fold-card card-pink">
          <summary>4. Planificador de fechas sensibles (preparar 7 días antes)</summary>
          <div class="fold-body">
            <p class="small-note">Anota fechas difíciles (aniversarios o días que remueven) para bajar un 30% a 50% tus compromisos esa semana y no llegar fundida:</p>
            <div class="two-col">
              <div class="field" style="margin-top: 0;">
                <label for="td-date">Fecha</label>
                <input id="td-date" class="input" type="text" placeholder="Ej: 22 de octubre">
              </div>
              <div class="field" style="margin-top: 0;">
                <label for="td-plan">Qué bajar o proteger esa semana</label>
                <input id="td-plan" class="input" type="text" placeholder="Ej: Sin juntas sociales, comida lista, día libre">
              </div>
            </div>
            <div class="btn-row">
              <button id="btn-add-tdate" class="btn btn-primary" type="button">Guardar fecha</button>
            </div>
            ${store.triggerDates.length ? `
              <div class="stack" style="gap: 8px; margin-top: 12px;">
                ${store.triggerDates.map((td, idx) => `
                  <div class="item-row row-between">
                    <div>
                      <strong style="font-size: 0.88rem;">${escapeHtml(td.date)}</strong>
                      <div class="small-note">${escapeHtml(td.plan)}</div>
                    </div>
                    <button class="mini-del" data-del-tdate="${idx}" type="button">Quitar</button>
                  </div>
                `).join('')}
              </div>
            ` : ''}
          </div>
        </details>
      </div>
    `;
  }

  function renderConflicto() {
    const pauseText = store.codes.pauseScript.replace('[HORA]', runtime.pauseTime || 'más tarde');
    const builtMsg = [
      runtime.confFact.trim(),
      runtime.confImpact.trim(),
      runtime.confRequest.trim(),
      runtime.confClose.trim()
    ].filter(Boolean).join('\n\n');

    const eventAgreement = `Antes de ir hoy necesito un acuerdo simple para estar tranquila:\n• Tiempo estimado: ${runtime.eventLimit}.\n• Si me saturo o me siento incómoda, mi señal discreta será: ${runtime.eventSignal}.\n• Si hago esa señal, nos retiramos sin discutir ahí.`;
    const ragePct = Math.round(((runtime.rageTotal - runtime.rageLeft) / runtime.rageTotal) * 100);
    const rageCauses = [
      'Calor, ruido, hambre o mucho café',
      'Alguien cruzó un límite o rompió un acuerdo',
      'Me sentí ignorada, excluida o pasada a llevar',
      'Hay pena o miedo escondidos debajo',
      'Aguanté demasiado antes de decir algo'
    ];

    return `
      <div class="stack">
        <div class="view-header">
          <button class="back-btn" data-go="home" type="button">← Volver</button>
          <h1 class="view-title">Conflicto, rabia o junta difícil</h1>
          <p class="view-sub">Primero baja la descarga física de adrenalina; recién después conversa o escribe límites.</p>
        </div>

        <div class="card card-urgent">
          <h2 class="section-title">0. Freno físico de rabia al tope (antes de responder o romper algo)</h2>
          <p class="small-note">La descarga fuerte de adrenalina dura unos <strong>20 minutos</strong>. Hablar, mandar audios o decidir antes sale desde la alarma, no desde ti:</p>
          <ul class="list-clean">
            <li><strong>Suelta el teléfono boca abajo</strong> (cero mensajes ni audios en caliente) y sal un momento de la pieza o aléjate de cosas frágiles.</li>
            <li><strong>Descarga física segura sin daño:</strong> agua helada en cara o muñecas 30 seg, empujar una pared con las palmas con fuerza 30 seg, retorcer fuerte una toalla o caminar rápido / hacer sentadillas 2 min.</li>
          </ul>

          <div class="timer-box" style="margin-top: 12px;">
            <div id="rage-readout" class="timer-readout urgent">${fmtTime(runtime.rageLeft)}</div>
            <div class="progress-track">
              <div id="rage-bar" class="progress-fill urgent" style="width: ${ragePct}%;"></div>
            </div>
            <div class="btn-row" style="justify-content: center; margin-top: 4px;">
              <button id="btn-rage-toggle" class="btn btn-urgent" type="button">${runtime.rageRunning ? 'Pausar' : 'Iniciar 20 min de enfriamiento'}</button>
              <button id="btn-rage-reset" class="btn" type="button">Reiniciar</button>
            </div>
          </div>

          <p class="small-note" style="margin-top: 12px;"><strong>¿Qué puede estar alimentando esta rabia?</strong> (toca lo que calce):</p>
          <div class="chip-grid">
            ${rageCauses.map((cause) => `
              <button class="chip ${runtime.rageTriggers.has(cause) ? 'selected-urgent' : ''}" data-rage-cause="${escapeHtml(cause)}" type="button">${escapeHtml(cause)}</button>
            `).join('')}
          </div>
          <p class="small-note" style="margin-top: 10px;">
            Si igual explotaste: no te machaques ni te hagas daño después. Cuando baje la ola puedes reparar la forma sin anular tu límite.
          </p>
        </div>

        <div class="card card-slate">
          <h2 class="section-title">1. Pedir una pausa con hora de regreso</h2>
          <p class="small-note">Responder en plena saturación o bloqueo empeora las cosas. Fija una hora concreta y corta la discusión ahora:</p>
          <div class="field">
            <label for="input-pause-time">Hora o momento para retomar:</label>
            <input id="input-pause-time" class="input" type="text" value="${escapeHtml(runtime.pauseTime)}">
          </div>
          <div id="pause-preview" class="preview-box">${escapeHtml(pauseText)}</div>
          <div class="btn-row">
            <button id="btn-copy-pause" class="btn btn-primary" type="button">Copiar pausa</button>
            <a id="link-wa-pause" class="btn" href="${buildWhatsAppUrl('', pauseText)}" target="_blank" rel="noopener">Enviar por WhatsApp</a>
          </div>
        </div>

        <details class="fold-card" open>
          <summary>2. Separar hechos exactos de heridas viejas (2 columnas)</summary>
          <div class="fold-body">
            <p class="small-note">Saca el ruido de la cabeza dividiendo qué ocurrió literalmente vs. qué herida antigua tocó:</p>
            <div class="two-col">
              <div class="field" style="margin-top: 0;">
                <label for="conf-obs">Columna A: Qué se dijo o hizo exactamente</label>
                <textarea id="conf-obs" class="textarea" placeholder="Solo hechos concretos, sin adivinar intenciones...">${escapeHtml(runtime.confObs)}</textarea>
              </div>
              <div class="field" style="margin-top: 0;">
                <label for="conf-wound">Columna B: Qué herida o miedo tocó</label>
                <textarea id="conf-wound" class="textarea" placeholder="Ej: sensación de exclusión, que no me crean, abandono...">${escapeHtml(runtime.confWound)}</textarea>
              </div>
            </div>
            <div class="btn-row">
              <button id="btn-save-conflict" class="btn" type="button">Guardar nota para terapia</button>
              <button id="btn-clear-conflict" class="btn" type="button">Limpiar</button>
            </div>
          </div>
        </details>

        <details class="fold-card">
          <summary>3. Armar un mensaje claro en 4 pasos (por escrito)</summary>
          <div class="fold-body">
            <p class="small-note">Escribir protege contra el bloqueo verbal. No hace falta justificar emociones complejas: usa hechos, impacto práctico y límite claro.</p>

            <div class="field">
              <label for="conf-fact">1. Hecho concreto</label>
              <input id="conf-fact" class="input" type="text" placeholder="Ej: Acordamos X y luego cambió sin avisarme." value="${escapeHtml(runtime.confFact)}">
            </div>
            <div class="field">
              <label for="conf-impact">2. Cómo me afecta en lo práctico</label>
              <input id="conf-impact" class="input" type="text" placeholder="Ej: Eso me desorganiza, me satura y me deja sin piso." value="${escapeHtml(runtime.confImpact)}">
            </div>
            <div class="field">
              <label for="conf-request">3. Límite o petición específica</label>
              <input id="conf-request" class="input" type="text" placeholder="Ej: Necesito que lo conversemos antes de decidir por mí." value="${escapeHtml(runtime.confRequest)}">
            </div>
            <div class="field">
              <label for="conf-close">4. Alternativa o cierre concreto</label>
              <input id="conf-close" class="input" type="text" placeholder="Ej: Podemos hablarlo mañana a las 19:00 con calma. ¿Te parece?" value="${escapeHtml(runtime.confClose)}">
            </div>

            <div id="conf-msg-preview" class="preview-box">${builtMsg ? escapeHtml(builtMsg) : 'Tu mensaje armado aparecerá aquí a medida que escribas...'}</div>
            <div class="btn-row">
              <button id="btn-copy-built" class="btn btn-primary" type="button">Copiar mensaje</button>
              <a id="link-wa-built" class="btn" href="${buildWhatsAppUrl('', builtMsg)}" target="_blank" rel="noopener">Abrir en WhatsApp</a>
            </div>
            <p class="small-note" style="margin-top: 8px;">Después de enviarlo: deja el teléfono boca abajo 15 minutos y haz algo físico para soltar la tensión.</p>
          </div>
        </details>

        <details class="fold-card card-pink">
          <summary>4. Antes de una junta o evento familiar difícil (acuerdo de salida)</summary>
          <div class="fold-body">
            <p class="small-note">La angustia antes de una junta baja mucho cuando sabes que tienes salida asegurada y sin escándalo:</p>
            <div class="two-col">
              <div class="field" style="margin-top: 0;">
                <label for="ev-limit">Tiempo máximo estimado</label>
                <input id="ev-limit" class="input" type="text" value="${escapeHtml(runtime.eventLimit)}">
              </div>
              <div class="field" style="margin-top: 0;">
                <label for="ev-signal">Señal discreta de salida</label>
                <input id="ev-signal" class="input" type="text" value="${escapeHtml(runtime.eventSignal)}">
              </div>
            </div>
            <div id="ev-preview" class="preview-box">${escapeHtml(eventAgreement)}</div>
            <div class="btn-row">
              <button id="btn-copy-event" class="btn btn-primary" type="button">Copiar acuerdo</button>
              <a id="link-wa-event" class="btn" href="${buildWhatsAppUrl('', eventAgreement)}" target="_blank" rel="noopener">Mandar por WhatsApp</a>
            </div>
          </div>
        </details>
      </div>
    `;
  }

  function renderApatia() {
    const cardText = store.friendCards[runtime.friendIndex % Math.max(store.friendCards.length, 1)] || '';
    return `
      <div class="stack">
        <div class="view-header">
          <button class="back-btn" data-go="home" type="button">← Volver</button>
          <h1 class="view-title">Días de cama, apatía o cabeza dura conmigo</h1>
          <p class="view-sub">Cuando no hay energía, una acción mínima viene antes que las ganas (no al revés).</p>
        </div>

        <div class="card card-sage">
          <h2 class="section-title">1. Elige UNA sola acción pequeña (próximos 10 min)</h2>
          <p class="small-note">Ignora toda la lista del día. Marca solo una:</p>
          <div class="check-list">
            ${store.microActions.map((act) => `
              <label class="check-item micro-item">
                <input type="checkbox" class="micro-cb">
                <span>${escapeHtml(act)}</span>
              </label>
            `).join('')}
          </div>
          <p id="micro-feedback" class="small-note" style="margin-top: 10px; font-weight: 700; color: var(--sage);"></p>
        </div>

        <div class="card card-pink">
          <div class="row-between">
            <h2 class="section-title">2. Tarjeta «Mejor amigo directo»</h2>
            <button id="btn-next-card-ap" class="pill-soft" type="button">Otra tarjeta</button>
          </div>
          <p style="margin-top: 8px; font-size: 0.94rem;">${escapeHtml(cardText)}</p>
        </div>

        <details class="fold-card card-urgent" open>
          <summary>3. Si cuidarte te da rechazo o ganas de decir «bla bla» (Efecto rebote)</summary>
          <div class="fold-body">
            <p style="font-size: 0.9rem;">
              En estudios con adultos autistas, cerca de la <strong>mitad</strong> siente incomodidad, vergüenza o rabia justo cuando intenta tratarse bien o recibir afecto. Pasa porque el cuerpo asocia bajar la guardia con momentos antiguos donde no era seguro hacerlo.
            </p>
            <p class="small-note" style="margin-top: 6px;">
              <strong>Cómo manejarlo:</strong> no te exijas sentir cariño ni frases bonitas. Trata el cuidado como <em>mantención mecánica</em> (echar agua, comer algo, descansar), igual que cuidar una máquina para que no se funda.
            </p>
          </div>
        </details>

        <details class="fold-card">
          <summary>4. Cuando la cabeza ataca tu cuerpo o dudas de los remedios</summary>
          <div class="fold-body">
            <ul class="list-clean" style="margin-top: 0;">
              <li><strong>Contraste de realidad:</strong> el agotamiento y la tristeza distorsionan cómo te ves en el espejo. Hoy no es día para probarte ropa ni sacar conclusiones sobre tu cuerpo.</li>
              <li><strong>Si haces ejercicio o pesas:</strong> que cambie la espalda o las piernas significa fuerza y músculo, no un fallo.</li>
              <li><strong>Si temes efectos secundarios de un medicamento:</strong> anota la duda para tu próxima consulta médica en vez de suspenderlo por tu cuenta.</li>
            </ul>
          </div>
        </details>

        <details class="fold-card">
          <summary>5. Tu Caja de Cuidados concreta</summary>
          <div class="fold-body">
            <ul class="list-clean" style="margin-top: 0;">
              ${store.careBox.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
            </ul>
          </div>
        </details>
      </div>
    `;
  }

  function renderCuerpo() {
    const levelNames = ['1 Tranquilo', '2 Leve', '3 Alerta', '4 Alto', '5 Límite'];
    const highLevel = runtime.bodyLevel >= 4;

    if (store.dailyChecks.date !== todayKey()) {
      store.dailyChecks = { date: todayKey(), done: [] };
      saveStore();
    }

    const logsHtml = store.bodyLogs.length
      ? store.bodyLogs.slice(0, 8).map((log) => `
          <div class="item-row" style="margin-top: 8px;">
            <div class="row-between">
              <strong style="font-size: 0.9rem;">Nivel ${log.level}/5</strong>
              <span class="small-note">${escapeHtml(log.date)}</span>
            </div>
            <div class="small-note" style="margin-top: 3px;">${log.signals.length ? escapeHtml(log.signals.join(' • ')) : 'Sin señales marcadas'}</div>
          </div>
        `).join('')
      : '<p class="small-note" style="margin-top: 8px;">Aún no hay registros guardados. Sirven para notar señales a tiempo y llevar a terapia sin tener que recordar toda la semana.</p>';

    return `
      <div class="stack">
        <div class="view-header">
          <h1 class="view-title">Cuerpo — Señales físicas sin adivinar emociones</h1>
          <p class="view-sub">Mirar el cuerpo en concreto ayuda a frenar antes de llegar al límite.</p>
        </div>

        <div class="card card-sage">
          <h2 class="section-title">Mantenimiento básico de hoy (sin culpa)</h2>
          <p class="small-note">Se reinicia solo cada día. Marca lo que ya hiciste:</p>
          <div class="check-list">
            ${store.dailyBasics.map((item) => {
              const isDone = store.dailyChecks.done.includes(item.id);
              return `
                <label class="check-item ${isDone ? 'checked' : ''}">
                  <input type="checkbox" data-daily-id="${item.id}" ${isDone ? 'checked' : ''}>
                  <span>${escapeHtml(item.label)}</span>
                </label>
              `;
            }).join('')}
          </div>
        </div>

        <div class="card">
          <h2 class="section-title">1. ¿En qué nivel está tu cuerpo ahora?</h2>
          <div class="thermo-row">
            ${[1, 2, 3, 4, 5].map((n) => `
              <button class="thermo-btn ${runtime.bodyLevel === n ? 'active' : ''} ${n >= 4 ? 'lvl-high' : ''}" data-body-lvl="${n}" type="button">
                <strong>${n}</strong>
                <span>${levelNames[n - 1].split(' ')[1]}</span>
              </button>
            `).join('')}
          </div>

          <h2 class="section-title" style="margin-top: 16px;">2. Marca las señales físicas exactas</h2>
          <div class="chip-grid">
            ${store.bodySignals.map((sig) => `
              <button class="chip ${runtime.bodySelected.has(sig) ? (sig.includes('daño') ? 'selected-urgent' : 'selected') : ''}" data-body-sig="${escapeHtml(sig)}" type="button">${escapeHtml(sig)}</button>
            `).join('')}
          </div>

          <div class="preview-box" style="margin-top: 14px;">
            <strong>Sugerencia para nivel ${runtime.bodyLevel}/5:</strong>
            ${highLevel
              ? 'Estás en zona alta. No te exijas conversaciones ni decisiones ahora. Pasa directo a bajar estímulos o al temporizador de 15 minutos.'
              : runtime.bodyLevel === 3
                ? 'Zona de alerta: haz 1 acción de mantención ahora (agua, comida simple, bajar ruido o pausa de 10 min) para no escalar a 4.'
                : 'Zona estable: buen momento para revisar o ajustar tu plan en En calma.'}
          </div>

          <div class="btn-row">
            <button id="btn-save-body" class="btn btn-primary" type="button">Guardar registro</button>
            ${highLevel ? `<button class="btn btn-urgent" data-go="urgencia" type="button">Ir a 15 min</button>` : ''}
            ${runtime.bodyLevel >= 3 ? `<button class="btn" data-go="saturacion" type="button">Bajar estímulos</button>` : ''}
          </div>
        </div>

        <div class="card">
          <div class="row-between">
            <h2 class="section-title">Últimos registros (solo en este teléfono)</h2>
            ${store.bodyLogs.length ? `<button id="btn-copy-logs" class="pill-soft" type="button">Copiar para terapia</button>` : ''}
          </div>
          ${logsHtml}
        </div>
      </div>
    `;
  }

  function renderCalma() {
    return `
      <div class="stack">
        <div class="view-header">
          <h1 class="view-title">En calma — Mi Plan Personal</h1>
          <p class="view-sub">Configura esto en un día tranquilo para que en un mal momento solo tengas que apretar botones. Todo queda guardado únicamente en tu teléfono.</p>
        </div>

        <div class="card">
          <h2 class="section-title">1. Nombre y red de apoyo (WhatsApp)</h2>
          <div class="field">
            <label for="cfg-app-name">Nombre visible arriba</label>
            <input id="cfg-app-name" class="input" type="text" value="${escapeHtml(store.appName)}" placeholder="Refugio Petivale">
          </div>

          <p class="small-note" style="margin-top: 12px;">Teléfonos con código de país (ej. 56912345678). Nunca se envían a ningún servidor.</p>
          ${store.contacts.map((c, idx) => `
            <div class="two-col">
              <div class="field" style="margin-top: 0;">
                <label for="cfg-cname-${idx}">Nombre contacto ${idx + 1}</label>
                <input id="cfg-cname-${idx}" class="input" type="text" value="${escapeHtml(c.label)}">
              </div>
              <div class="field" style="margin-top: 0;">
                <label for="cfg-cphone-${idx}">WhatsApp (ej. 569...)</label>
                <input id="cfg-cphone-${idx}" class="input" type="tel" inputmode="numeric" value="${escapeHtml(c.phone)}" placeholder="569...">
              </div>
            </div>
          `).join('')}

          <div class="two-col" style="margin-top: 12px;">
            <div class="field" style="margin-top: 0;">
              <label for="cfg-psy-name">Psicóloga (nombre)</label>
              <input id="cfg-psy-name" class="input" type="text" value="${escapeHtml(store.clinical.psychologistName)}">
            </div>
            <div class="field" style="margin-top: 0;">
              <label for="cfg-psy-phone">Teléfono Psicóloga</label>
              <input id="cfg-psy-phone" class="input" type="tel" value="${escapeHtml(store.clinical.psychologistPhone)}" placeholder="+569...">
            </div>
          </div>

          <div class="two-col">
            <div class="field" style="margin-top: 0;">
              <label for="cfg-doc-name">Psiquiatra (nombre)</label>
              <input id="cfg-doc-name" class="input" type="text" value="${escapeHtml(store.clinical.psychiatristName)}">
            </div>
            <div class="field" style="margin-top: 0;">
              <label for="cfg-doc-phone">Teléfono Psiquiatra / Secretaría</label>
              <input id="cfg-doc-phone" class="input" type="tel" value="${escapeHtml(store.clinical.psychiatristPhone)}" placeholder="+569...">
            </div>
          </div>

          <div class="field">
            <label for="cfg-orange">Mensaje Código Naranja (distracción sin consejos)</label>
            <textarea id="cfg-orange" class="textarea">${escapeHtml(store.codes.orange)}</textarea>
          </div>
          <div class="field">
            <label for="cfg-red">Mensaje Código Rojo (acompañamiento directo)</label>
            <textarea id="cfg-red" class="textarea">${escapeHtml(store.codes.red)}</textarea>
          </div>
          <div class="field">
            <label for="cfg-shield">Mensaje Escudo de Duelo</label>
            <textarea id="cfg-shield" class="textarea">${escapeHtml(store.codes.griefShield)}</textarea>
          </div>

          <div class="btn-row">
            <button id="btn-save-cfg" class="btn btn-primary btn-block" type="button">Guardar mi plan en este teléfono</button>
          </div>
        </div>

        <details class="fold-card" open>
          <summary>2. Revisión después de la tormenta (24–48 h después, sin culpa)</summary>
          <div class="fold-body">
            <p class="small-note">Cuando ya estés tranquila, anota en 4 líneas qué pasó para ajustar tu plan o llevarlo a terapia:</p>
            <div class="field">
              <label for="after-before">Qué pasó antes (ruido, calor, discusión, recuerdo)</label>
              <input id="after-before" class="input" type="text" placeholder="Ej: Mucho calor + discusión por mensaje">
            </div>
            <div class="field">
              <label for="after-body">Qué sintió el cuerpo</label>
              <input id="after-body" class="input" type="text" placeholder="Ej: Pecho apretado, llanto, bloqueo">
            </div>
            <div class="field">
              <label for="after-did">Qué hice</label>
              <input id="after-did" class="input" type="text" placeholder="Ej: Agua fría + mandé Código Naranja">
            </div>
            <div class="field">
              <label for="after-keep">Qué sirvió o qué ajustaría para la próxima</label>
              <input id="after-keep" class="input" type="text" placeholder="Ej: Pedir pausa antes de responder">
            </div>
            <div class="btn-row">
              <button id="btn-save-after" class="btn btn-primary" type="button">Guardar revisión</button>
              ${store.afterLogs.length ? `<button id="btn-copy-after" class="btn" type="button">Copiar para terapia</button>` : ''}
            </div>
            ${store.afterLogs.length ? `
              <div class="stack" style="gap: 8px; margin-top: 12px;">
                ${store.afterLogs.slice(0, 5).map((a, idx) => `
                  <div class="item-row">
                    <div class="row-between">
                      <strong style="font-size: 0.84rem;">${escapeHtml(a.date)}</strong>
                      <button class="mini-del" data-del-after="${idx}" type="button">Quitar</button>
                    </div>
                    <div class="small-note"><strong>Antes:</strong> ${escapeHtml(a.before)} | <strong>Cuerpo:</strong> ${escapeHtml(a.body)}</div>
                    <div class="small-note"><strong>Hice:</strong> ${escapeHtml(a.did)} | <strong>Ajuste:</strong> ${escapeHtml(a.keep)}</div>
                  </div>
                `).join('')}
              </div>
            ` : ''}
          </div>
        </details>

        <details class="fold-card">
          <summary>3. Editar mi Caja de Cuidados (${store.careBox.length})</summary>
          <div class="fold-body">
            <div class="stack" style="gap: 8px;">
              ${store.careBox.map((item, i) => `
                <div class="item-row row-between">
                  <span style="font-size: 0.86rem;">${escapeHtml(item)}</span>
                  <button class="mini-del" data-del-care="${i}" type="button">Quitar</button>
                </div>
              `).join('')}
            </div>
            <div class="field">
              <label for="cfg-new-care">Agregar recurso o ancla propia</label>
              <input id="cfg-new-care" class="input" type="text" placeholder="Ej: Té caliente / Coser 15 min / Escuchar canción X">
            </div>
            <div class="btn-row">
              <button id="btn-add-care" class="btn btn-primary" type="button">Agregar a mi caja</button>
            </div>
          </div>
        </details>

        <details class="fold-card">
          <summary>4. Editar mis Tarjetas Directas (${store.friendCards.length})</summary>
          <div class="fold-body">
            <p class="small-note">Borra cualquier frase que no te represente y escribe frases tuyas, en tu tono real:</p>
            <div class="stack" style="gap: 8px; margin-top: 8px;">
              ${store.friendCards.map((fc, i) => `
                <div class="item-row row-between">
                  <span style="font-size: 0.86rem;">${escapeHtml(fc)}</span>
                  <button class="mini-del" data-del-fcard="${i}" type="button">Quitar</button>
                </div>
              `).join('')}
            </div>
            <div class="field">
              <label for="cfg-new-fcard">Nueva tarjeta en tu propio tono</label>
              <input id="cfg-new-fcard" class="input" type="text" placeholder="Ej: Respira y come algo antes de odiar al mundo.">
            </div>
            <div class="btn-row">
              <button id="btn-add-fcard" class="btn btn-primary" type="button">Agregar tarjeta</button>
            </div>
          </div>
        </details>

        <details class="fold-card">
          <summary>5. Decisiones estacionadas 24h (${store.pendingIdeas.length})</summary>
          <div class="fold-body">
            ${store.pendingIdeas.length
              ? store.pendingIdeas.map((it, i) => `
                  <div class="item-row row-between" style="margin-top: 8px;">
                    <div>
                      <div style="font-size: 0.88rem; font-weight: 700;">${escapeHtml(it.text)}</div>
                      <div class="small-note">${escapeHtml(it.date)}</div>
                    </div>
                    <button class="mini-del" data-del-idea="${i}" type="button">Listo</button>
                  </div>
                `).join('')
              : '<p class="small-note">No tienes decisiones en pausa de 24 horas.</p>'
            }
          </div>
        </details>

        <div class="card card-plum">
          <h2 class="section-title">6. Guía aparte para familiares y amigos</h2>
          <p class="small-note">Un enlace directo para compartir con tu mamá, tu esposo o amigos cercanos con pautas para contener crisis y poner límites claros.</p>
          <div class="btn-row">
            <a class="btn btn-primary" href="./cercanos.html">Abrir guía para cercanos</a>
            <button id="btn-calma-copy-cercanos" class="btn" type="button">Copiar enlace</button>
            <a class="btn" href="${buildWhatsAppUrl('', 'Te comparto esta guía práctica para acompañarme mejor (crisis, cómo funciona mi mente y cómo poner límites sanos): ' + new URL('./cercanos.html', window.location.href).href)}" target="_blank" rel="noopener">Compartir por WhatsApp</a>
          </div>
        </div>

        <div class="card card-pink">
          <h2 class="section-title">7. Guardar como ícono en tu iPhone (Safari)</h2>
          <ol class="list-clean">
            <li>Abre esta página en <strong>Safari</strong> (no dentro del visor de WhatsApp).</li>
            <li>Toca el botón <strong>Compartir</strong> (cuadrado con flecha hacia arriba).</li>
            <li>Elige <strong>«Agregar a inicio»</strong>. Quedará en tu pantalla y funcionará incluso sin internet.</li>
          </ol>
        </div>

        <div class="card">
          <h2 class="section-title">8. Respaldo y privacidad</h2>
          <p class="small-note">Puedes guardar una copia de tu plan por si cambias de celular o quieres compartirla con tu psicóloga.</p>
          <div class="btn-row">
            <button id="btn-export-json" class="btn" type="button">Descargar respaldo</button>
            <label class="btn" style="cursor: pointer;">
              Cargar respaldo
              <input id="input-import-json" type="file" accept="application/json" style="display: none;">
            </label>
            <button id="btn-reset-all" class="btn btn-urgent" type="button">Borrar datos del teléfono</button>
          </div>
        </div>
      </div>
    `;
  }

  // ===================== RENDER Y EVENTOS =====================

  function eduCtx() {
    return {
      store,
      escapeHtml,
      buildWhatsAppUrl,
      copyText,
      showToast,
      saveStore,
      render,
      navigate
    };
  }

  function render() {
    const main = document.getElementById('app-main');
    if (!main) return;
    syncAppName();

    const views = {
      home: renderHome,
      urgencia: renderUrgencia,
      saturacion: renderSaturacion,
      duelo: renderDuelo,
      conflicto: renderConflicto,
      apatia: renderApatia,
      cuerpo: renderCuerpo,
      entender: () => (window.REFUGIO_EDU ? window.REFUGIO_EDU.render(eduCtx()) : renderHome()),
      calma: renderCalma
    };

    main.innerHTML = (views[runtime.view] || renderHome)();
    bindViewEvents();
  }

  function bindViewEvents() {
    document.querySelectorAll('[data-go]').forEach((el) => {
      el.addEventListener('click', () => navigate(el.dataset.go));
    });

    const nextCard = document.getElementById('btn-next-card') || document.getElementById('btn-next-card-ap');
    if (nextCard) {
      nextCard.addEventListener('click', () => {
        runtime.friendIndex = (runtime.friendIndex + 1) % Math.max(store.friendCards.length, 1);
        render();
      });
    }

    document.querySelectorAll('.check-item input[type="checkbox"]').forEach((cb) => {
      cb.addEventListener('change', () => {
        cb.closest('.check-item').classList.toggle('checked', cb.checked);
        if (cb.classList.contains('micro-cb')) {
          const count = document.querySelectorAll('.micro-cb:checked').length;
          const fb = document.getElementById('micro-feedback');
          if (fb) {
            fb.textContent = count > 0
              ? `Hecho (${count}). Con una sola acción pequeña ya rompiste la inercia de hoy.`
              : '';
          }
        }
        if (cb.dataset.dailyId) {
          const id = cb.dataset.dailyId;
          store.dailyChecks.date = todayKey();
          if (cb.checked && !store.dailyChecks.done.includes(id)) {
            store.dailyChecks.done.push(id);
          } else if (!cb.checked) {
            store.dailyChecks.done = store.dailyChecks.done.filter((x) => x !== id);
          }
          saveStore();
        }
      });
    });

    // Urgencia
    if (runtime.view === 'urgencia') {
      const toggleBtn = document.getElementById('btn-urg-toggle');
      const resetBtn = document.getElementById('btn-urg-reset');
      const readout = document.getElementById('urg-readout');
      const bar = document.getElementById('urg-bar');

      toggleBtn.addEventListener('click', () => {
        if (runtime.urgRunning) {
          clearInterval(runtime.urgInterval);
          runtime.urgInterval = null;
          runtime.urgRunning = false;
          toggleBtn.textContent = 'Reanudar';
        } else {
          if (runtime.urgLeft <= 0) runtime.urgLeft = runtime.urgTotal;
          runtime.urgRunning = true;
          toggleBtn.textContent = 'Pausar';
          runtime.urgInterval = setInterval(() => {
            if (runtime.urgLeft > 0) {
              runtime.urgLeft -= 1;
              readout.textContent = fmtTime(runtime.urgLeft);
              bar.style.width = `${Math.round(((runtime.urgTotal - runtime.urgLeft) / runtime.urgTotal) * 100)}%`;
            } else {
              clearInterval(runtime.urgInterval);
              runtime.urgInterval = null;
              runtime.urgRunning = false;
              toggleBtn.textContent = '15 min completados';
              showToast('Atravesaste los 15 minutos. Revisa cómo se siente tu cuerpo ahora.');
            }
          }, 1000);
        }
      });

      resetBtn.addEventListener('click', () => {
        if (runtime.urgInterval) clearInterval(runtime.urgInterval);
        runtime.urgInterval = null;
        runtime.urgRunning = false;
        runtime.urgLeft = runtime.urgTotal;
        readout.textContent = fmtTime(runtime.urgLeft);
        bar.style.width = '0%';
        toggleBtn.textContent = 'Iniciar 15 min';
      });

      const select = document.getElementById('urg-contact-select');
      select.addEventListener('change', () => {
        runtime.selectedContactIdx = Number(select.value);
        const c = store.contacts[runtime.selectedContactIdx] || { phone: '' };
        document.getElementById('link-wa-orange').href = buildWhatsAppUrl(c.phone, store.codes.orange);
        document.getElementById('link-wa-red').href = buildWhatsAppUrl(c.phone, store.codes.red);
      });

      document.getElementById('btn-copy-orange').addEventListener('click', () => copyText(store.codes.orange));
      document.getElementById('btn-copy-red').addEventListener('click', () => copyText(store.codes.red));
    }

    // Saturacion
    if (runtime.view === 'saturacion') {
      document.querySelectorAll('[data-sat-env]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const k = btn.dataset.satEnv;
          runtime.satChecks[k] = !runtime.satChecks[k];
          render();
        });
      });

      document.querySelectorAll('[data-sat-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          runtime.satTab = btn.dataset.satTab;
          render();
        });
      });

      const breathBtn = document.getElementById('btn-breath-toggle');
      const orb = document.getElementById('breath-orb');
      const bText = document.getElementById('breath-text');
      const bCycles = document.getElementById('breath-cycles');

      function stopBreath() {
        if (runtime.breathTimeout) clearTimeout(runtime.breathTimeout);
        runtime.breathTimeout = null;
        runtime.breathRunning = false;
        orb.className = 'breath-orb';
        orb.textContent = 'Listo';
        bText.textContent = 'Toca iniciar para seguir el ritmo visual';
        breathBtn.textContent = 'Iniciar 6 ciclos';
      }

      function runBreathCycle(cycle) {
        if (!runtime.breathRunning) return;
        if (cycle > 6) {
          stopBreath();
          bText.textContent = '6 ciclos completados. Nota si bajó un poco la tensión física.';
          bCycles.textContent = 'Ciclo 6 de 6';
          return;
        }
        bCycles.textContent = `Ciclo ${cycle} de 6`;
        orb.className = 'breath-orb inhale-1';
        orb.textContent = 'Inhala 1';
        bText.textContent = 'Toma aire por la nariz (profundo)';
        runtime.breathTimeout = setTimeout(() => {
          if (!runtime.breathRunning) return;
          orb.className = 'breath-orb inhale-2';
          orb.textContent = '+ Corta';
          bText.textContent = 'Segunda toma corta de aire por la nariz';
          runtime.breathTimeout = setTimeout(() => {
            if (!runtime.breathRunning) return;
            orb.className = 'breath-orb exhale';
            orb.textContent = 'Bota lento';
            bText.textContent = 'Bota el aire lento por la boca hasta vaciar';
            runtime.breathTimeout = setTimeout(() => runBreathCycle(cycle + 1), 5500);
          }, 1200);
        }, 2500);
      }

      breathBtn.addEventListener('click', () => {
        if (runtime.breathRunning) stopBreath();
        else {
          runtime.breathRunning = true;
          breathBtn.textContent = 'Detener';
          runBreathCycle(1);
        }
      });

      // Dosificador 30 min
      const fBtn = document.getElementById('btn-focus-toggle');
      const fReset = document.getElementById('btn-focus-reset');
      const fRead = document.getElementById('focus-readout');
      const fBar = document.getElementById('focus-bar');

      fBtn.addEventListener('click', () => {
        if (runtime.focusRunning) {
          clearInterval(runtime.focusInterval);
          runtime.focusInterval = null;
          runtime.focusRunning = false;
          fBtn.textContent = 'Reanudar';
        } else {
          if (runtime.focusLeft <= 0) runtime.focusLeft = runtime.focusTotal;
          runtime.focusRunning = true;
          fBtn.textContent = 'Pausar';
          runtime.focusInterval = setInterval(() => {
            if (runtime.focusLeft > 0) {
              runtime.focusLeft -= 1;
              fRead.textContent = fmtTime(runtime.focusLeft);
              fBar.style.width = `${Math.round(((runtime.focusTotal - runtime.focusLeft) / runtime.focusTotal) * 100)}%`;
            } else {
              clearInterval(runtime.focusInterval);
              runtime.focusInterval = null;
              runtime.focusRunning = false;
              fBtn.textContent = 'Bloque listo';
              showToast('30 minutos listos: toma agua, come algo y decide si parar por hoy.');
            }
          }, 1000);
        }
      });

      fReset.addEventListener('click', () => {
        if (runtime.focusInterval) clearInterval(runtime.focusInterval);
        runtime.focusRunning = false;
        runtime.focusLeft = runtime.focusTotal;
        fRead.textContent = fmtTime(runtime.focusLeft);
        fBar.style.width = '0%';
        fBtn.textContent = 'Iniciar bloque 30 min';
      });

      document.getElementById('btn-save-idea').addEventListener('click', () => {
        const input = document.getElementById('input-idea-24h');
        const val = input.value.trim();
        if (!val) {
          showToast('Escribe primero qué quieres dejar en pausa.');
          return;
        }
        store.pendingIdeas.unshift({
          text: val,
          date: new Date().toLocaleString('es-CL', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
        });
        saveStore();
        input.value = '';
        showToast('Guardado por 24 horas. Lo revisas mañana en calma.');
      });
    }

    // Duelo
    if (runtime.view === 'duelo') {
      document.querySelectorAll('[data-grief-min]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (runtime.griefInterval) clearInterval(runtime.griefInterval);
          runtime.griefRunning = false;
          runtime.griefMinutes = Number(btn.dataset.griefMin);
          runtime.griefLeft = runtime.griefMinutes * 60;
          render();
        });
      });

      const gBtn = document.getElementById('btn-grief-toggle');
      const gReset = document.getElementById('btn-grief-reset');
      const gRead = document.getElementById('grief-readout');
      const gBar = document.getElementById('grief-bar');

      gBtn.addEventListener('click', () => {
        if (runtime.griefRunning) {
          clearInterval(runtime.griefInterval);
          runtime.griefInterval = null;
          runtime.griefRunning = false;
          gBtn.textContent = 'Reanudar';
        } else {
          if (runtime.griefLeft <= 0) runtime.griefLeft = runtime.griefMinutes * 60;
          runtime.griefRunning = true;
          gBtn.textContent = 'Pausar';
          runtime.griefInterval = setInterval(() => {
            if (runtime.griefLeft > 0) {
              runtime.griefLeft -= 1;
              gRead.textContent = fmtTime(runtime.griefLeft);
              gBar.style.width = `${Math.round(((runtime.griefMinutes * 60 - runtime.griefLeft) / (runtime.griefMinutes * 60)) * 100)}%`;
            } else {
              clearInterval(runtime.griefInterval);
              runtime.griefInterval = null;
              runtime.griefRunning = false;
              gBtn.textContent = 'Bloque terminado';
              showToast('Terminó el bloque. Pasa a 1 acción física concreta.');
            }
          }, 1000);
        }
      });

      gReset.addEventListener('click', () => {
        if (runtime.griefInterval) clearInterval(runtime.griefInterval);
        runtime.griefRunning = false;
        runtime.griefLeft = runtime.griefMinutes * 60;
        gRead.textContent = fmtTime(runtime.griefLeft);
        gBar.style.width = '0%';
        gBtn.textContent = 'Iniciar bloque';
      });

      const fbBtn = document.getElementById('btn-fb-toggle');
      const fbReset = document.getElementById('btn-fb-reset');
      const fbRead = document.getElementById('fb-readout');

      fbBtn.addEventListener('click', () => {
        if (runtime.fbRunning) {
          clearInterval(runtime.fbInterval);
          runtime.fbRunning = false;
          fbBtn.textContent = 'Reanudar';
        } else {
          if (runtime.fbLeft <= 0) runtime.fbLeft = 60;
          runtime.fbRunning = true;
          fbBtn.textContent = 'Pausar';
          runtime.fbInterval = setInterval(() => {
            if (runtime.fbLeft > 0) {
              runtime.fbLeft -= 1;
              fbRead.textContent = fmtTime(runtime.fbLeft);
            } else {
              clearInterval(runtime.fbInterval);
              runtime.fbRunning = false;
              fbBtn.textContent = 'Listo (60 seg)';
              showToast('60 segundos listos. Revisa si bajó o subió el malestar.');
            }
          }, 1000);
        }
      });

      fbReset.addEventListener('click', () => {
        if (runtime.fbInterval) clearInterval(runtime.fbInterval);
        runtime.fbRunning = false;
        runtime.fbLeft = 60;
        fbRead.textContent = fmtTime(60);
        fbBtn.textContent = 'Iniciar 60 seg';
      });

      document.getElementById('btn-copy-shield').addEventListener('click', () => copyText(store.codes.griefShield));

      document.getElementById('btn-add-tdate').addEventListener('click', () => {
        const dVal = document.getElementById('td-date').value.trim();
        const pVal = document.getElementById('td-plan').value.trim();
        if (!dVal) {
          showToast('Escribe una fecha primero.');
          return;
        }
        store.triggerDates.unshift({ date: dVal, plan: pVal || 'Bajar exigencia y proteger descanso esa semana.' });
        saveStore();
        render();
        showToast('Fecha sensible guardada.');
      });

      document.querySelectorAll('[data-del-tdate]').forEach((btn) => {
        btn.addEventListener('click', () => {
          store.triggerDates.splice(Number(btn.dataset.delTdate), 1);
          saveStore();
          render();
        });
      });
    }

    // Conflicto
    if (runtime.view === 'conflicto') {
      const rBtn = document.getElementById('btn-rage-toggle');
      const rReset = document.getElementById('btn-rage-reset');
      const rRead = document.getElementById('rage-readout');
      const rBar = document.getElementById('rage-bar');

      rBtn.addEventListener('click', () => {
        if (runtime.rageRunning) {
          clearInterval(runtime.rageInterval);
          runtime.rageRunning = false;
          rBtn.textContent = 'Reanudar 20 min';
        } else {
          if (runtime.rageLeft <= 0) runtime.rageLeft = runtime.rageTotal;
          runtime.rageRunning = true;
          rBtn.textContent = 'Pausar';
          runtime.rageInterval = setInterval(() => {
            if (runtime.rageLeft > 0) {
              runtime.rageLeft -= 1;
              rRead.textContent = fmtTime(runtime.rageLeft);
              rBar.style.width = `${Math.round(((runtime.rageTotal - runtime.rageLeft) / runtime.rageTotal) * 100)}%`;
            } else {
              clearInterval(runtime.rageInterval);
              runtime.rageRunning = false;
              rBtn.textContent = 'Enfriamiento listo';
              showToast('20 minutos listos. Ahora la adrenalina bajó y puedes decidir con más calma.');
            }
          }, 1000);
        }
      });

      rReset.addEventListener('click', () => {
        if (runtime.rageInterval) clearInterval(runtime.rageInterval);
        runtime.rageRunning = false;
        runtime.rageLeft = runtime.rageTotal;
        rRead.textContent = fmtTime(runtime.rageTotal);
        rBar.style.width = '0%';
        rBtn.textContent = 'Iniciar 20 min de enfriamiento';
      });

      document.querySelectorAll('[data-rage-cause]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const c = btn.dataset.rageCause;
          if (runtime.rageTriggers.has(c)) runtime.rageTriggers.delete(c);
          else runtime.rageTriggers.add(c);
          btn.classList.toggle('selected-urgent', runtime.rageTriggers.has(c));
        });
      });

      const pauseIn = document.getElementById('input-pause-time');
      const pausePrev = document.getElementById('pause-preview');
      const pauseWa = document.getElementById('link-wa-pause');

      pauseIn.addEventListener('input', () => {
        runtime.pauseTime = pauseIn.value;
        const txt = store.codes.pauseScript.replace('[HORA]', runtime.pauseTime || 'más tarde');
        pausePrev.textContent = txt;
        pauseWa.href = buildWhatsAppUrl('', txt);
      });

      document.getElementById('btn-copy-pause').addEventListener('click', () => {
        copyText(store.codes.pauseScript.replace('[HORA]', runtime.pauseTime || 'más tarde'));
      });

      const obsEl = document.getElementById('conf-obs');
      const woundEl = document.getElementById('conf-wound');
      obsEl.addEventListener('input', () => { runtime.confObs = obsEl.value; });
      woundEl.addEventListener('input', () => { runtime.confWound = woundEl.value; });

      document.getElementById('btn-save-conflict').addEventListener('click', () => {
        if (!runtime.confObs.trim() && !runtime.confWound.trim()) {
          showToast('Escribe algo en alguna de las columnas primero.');
          return;
        }
        store.conflictLogs.unshift({
          date: new Date().toLocaleString('es-CL', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }),
          obs: runtime.confObs.trim(),
          wound: runtime.confWound.trim()
        });
        saveStore();
        showToast('Nota guardada en tu teléfono para revisar en calma.');
      });

      document.getElementById('btn-clear-conflict').addEventListener('click', () => {
        runtime.confObs = '';
        runtime.confWound = '';
        obsEl.value = '';
        woundEl.value = '';
      });

      function updateBuiltMsg() {
        const msg = [runtime.confFact, runtime.confImpact, runtime.confRequest, runtime.confClose]
          .map((s) => s.trim())
          .filter(Boolean)
          .join('\n\n');
        document.getElementById('conf-msg-preview').textContent = msg || 'Tu mensaje armado aparecerá aquí a medida que escribas...';
        document.getElementById('link-wa-built').href = buildWhatsAppUrl('', msg);
      }

      [
        ['conf-fact', 'confFact'],
        ['conf-impact', 'confImpact'],
        ['conf-request', 'confRequest'],
        ['conf-close', 'confClose']
      ].forEach(([id, key]) => {
        const el = document.getElementById(id);
        el.addEventListener('input', () => {
          runtime[key] = el.value;
          updateBuiltMsg();
        });
      });

      document.getElementById('btn-copy-built').addEventListener('click', () => {
        const msg = [runtime.confFact, runtime.confImpact, runtime.confRequest, runtime.confClose]
          .map((s) => s.trim())
          .filter(Boolean)
          .join('\n\n');
        if (!msg) {
          showToast('Completa al menos un paso primero.');
          return;
        }
        copyText(msg);
      });

      // Acuerdo de junta/evento
      const evLimit = document.getElementById('ev-limit');
      const evSignal = document.getElementById('ev-signal');
      function updateEventPreview() {
        runtime.eventLimit = evLimit.value;
        runtime.eventSignal = evSignal.value;
        const txt = `Antes de ir hoy necesito un acuerdo simple para estar tranquila:\n• Tiempo estimado: ${runtime.eventLimit}.\n• Si me saturo o me siento incómoda, mi señal discreta será: ${runtime.eventSignal}.\n• Si hago esa señal, nos retiramos sin discutir ahí.`;
        document.getElementById('ev-preview').textContent = txt;
        document.getElementById('link-wa-event').href = buildWhatsAppUrl('', txt);
      }
      evLimit.addEventListener('input', updateEventPreview);
      evSignal.addEventListener('input', updateEventPreview);
      document.getElementById('btn-copy-event').addEventListener('click', () => {
        copyText(document.getElementById('ev-preview').textContent);
      });
    }

    // Cuerpo
    if (runtime.view === 'cuerpo') {
      document.querySelectorAll('[data-body-lvl]').forEach((btn) => {
        btn.addEventListener('click', () => {
          runtime.bodyLevel = Number(btn.dataset.bodyLvl);
          render();
        });
      });

      document.querySelectorAll('[data-body-sig]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const sig = btn.dataset.bodySig;
          if (runtime.bodySelected.has(sig)) runtime.bodySelected.delete(sig);
          else runtime.bodySelected.add(sig);
          render();
        });
      });

      document.getElementById('btn-save-body').addEventListener('click', () => {
        store.bodyLogs.unshift({
          date: new Date().toLocaleString('es-CL', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }),
          level: runtime.bodyLevel,
          signals: Array.from(runtime.bodySelected)
        });
        if (store.bodyLogs.length > 40) store.bodyLogs = store.bodyLogs.slice(0, 40);
        runtime.bodySelected.clear();
        saveStore();
        showToast('Registro guardado en tu teléfono.');
        render();
      });

      const copyLogsBtn = document.getElementById('btn-copy-logs');
      if (copyLogsBtn) {
        copyLogsBtn.addEventListener('click', () => {
          const summary = store.bodyLogs.slice(0, 10)
            .map((l) => `- ${l.date} | Nivel ${l.level}/5 | ${l.signals.join(', ') || 'sin detalle'}`)
            .join('\n');
          copyText(`Resumen corporal reciente:\n${summary}`);
        });
      }
    }

    // Entender (psicoeducacion)
    if (runtime.view === 'entender' && window.REFUGIO_EDU) {
      window.REFUGIO_EDU.bind(eduCtx());
    }

    // En calma
    if (runtime.view === 'calma') {
      document.getElementById('btn-save-cfg').addEventListener('click', () => {
        const newName = document.getElementById('cfg-app-name').value.trim();
        store.appName = newName || 'Refugio Petivale';
        store.contacts = store.contacts.map((c, i) => ({
          id: c.id,
          label: document.getElementById(`cfg-cname-${i}`).value.trim() || `Contacto ${i + 1}`,
          phone: document.getElementById(`cfg-cphone-${i}`).value.trim()
        }));
        store.clinical.psychologistName = document.getElementById('cfg-psy-name').value.trim() || 'Psicóloga';
        store.clinical.psychologistPhone = document.getElementById('cfg-psy-phone').value.trim();
        store.clinical.psychiatristName = document.getElementById('cfg-doc-name').value.trim() || 'Psiquiatra';
        store.clinical.psychiatristPhone = document.getElementById('cfg-doc-phone').value.trim();
        store.codes.orange = document.getElementById('cfg-orange').value.trim() || window.REFUGIO_DEFAULTS.codes.orange;
        store.codes.red = document.getElementById('cfg-red').value.trim() || window.REFUGIO_DEFAULTS.codes.red;
        store.codes.griefShield = document.getElementById('cfg-shield').value.trim() || window.REFUGIO_DEFAULTS.codes.griefShield;
        saveStore();
        syncAppName();
        showToast('Plan guardado en este teléfono.');
      });

      document.getElementById('btn-save-after').addEventListener('click', () => {
        const before = document.getElementById('after-before').value.trim();
        const body = document.getElementById('after-body').value.trim();
        const did = document.getElementById('after-did').value.trim();
        const keep = document.getElementById('after-keep').value.trim();
        if (!before && !body && !did && !keep) {
          showToast('Completa al menos un campo primero.');
          return;
        }
        store.afterLogs.unshift({
          date: new Date().toLocaleString('es-CL', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }),
          before: before || '—',
          body: body || '—',
          did: did || '—',
          keep: keep || '—'
        });
        saveStore();
        render();
        showToast('Revisión guardada sin culpa.');
      });

      const copyAfter = document.getElementById('btn-copy-after');
      if (copyAfter) {
        copyAfter.addEventListener('click', () => {
          const text = store.afterLogs.slice(0, 5)
            .map((a) => `[${a.date}]\n- Antes: ${a.before}\n- Cuerpo: ${a.body}\n- Qué hice: ${a.did}\n- Ajuste: ${a.keep}`)
            .join('\n\n');
          copyText(`Revisiones en calma:\n\n${text}`);
        });
      }

      document.querySelectorAll('[data-del-after]').forEach((btn) => {
        btn.addEventListener('click', () => {
          store.afterLogs.splice(Number(btn.dataset.delAfter), 1);
          saveStore();
          render();
        });
      });

      document.getElementById('btn-add-care').addEventListener('click', () => {
        const input = document.getElementById('cfg-new-care');
        const v = input.value.trim();
        if (!v) return;
        store.careBox.push(v);
        saveStore();
        render();
        showToast('Agregado a tu caja de cuidados.');
      });

      document.querySelectorAll('[data-del-care]').forEach((btn) => {
        btn.addEventListener('click', () => {
          store.careBox.splice(Number(btn.dataset.delCare), 1);
          saveStore();
          render();
        });
      });

      document.getElementById('btn-add-fcard').addEventListener('click', () => {
        const input = document.getElementById('cfg-new-fcard');
        const v = input.value.trim();
        if (!v) return;
        store.friendCards.push(v);
        saveStore();
        render();
        showToast('Tarjeta agregada.');
      });

      document.querySelectorAll('[data-del-fcard]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (store.friendCards.length <= 1) {
            showToast('Deja al menos una tarjeta.');
            return;
          }
          store.friendCards.splice(Number(btn.dataset.delFcard), 1);
          saveStore();
          render();
        });
      });

      document.querySelectorAll('[data-del-idea]').forEach((btn) => {
        btn.addEventListener('click', () => {
          store.pendingIdeas.splice(Number(btn.dataset.delIdea), 1);
          saveStore();
          render();
        });
      });

      const copyCercanosCalma = document.getElementById('btn-calma-copy-cercanos');
      if (copyCercanosCalma) {
        copyCercanosCalma.addEventListener('click', () => {
          copyText(new URL('./cercanos.html', window.location.href).href);
        });
      }

      document.getElementById('btn-export-json').addEventListener('click', () => {
        const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'respaldo-refugio-petivale.json';
        a.click();
        URL.revokeObjectURL(url);
        showToast('Respaldo descargado.');
      });

      document.getElementById('input-import-json').addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(String(reader.result));
            store = { ...deepClone(window.REFUGIO_DEFAULTS), ...parsed };
            saveStore();
            render();
            showToast('Respaldo cargado.');
          } catch (_) {
            showToast('Ese archivo de respaldo no se pudo leer.');
          }
        };
        reader.readAsText(file);
      });

      document.getElementById('btn-reset-all').addEventListener('click', () => {
        if (confirm('¿Seguro que quieres borrar tus datos de este teléfono y volver a los textos iniciales?')) {
          localStorage.removeItem(STORAGE_KEY);
          localStorage.removeItem(LEGACY_KEY);
          store = loadStore();
          render();
          showToast('Datos borrados.');
        }
      });
    }
  }

  // Navegacion global
  document.getElementById('btn-home-brand').addEventListener('click', () => navigate('home'));
  document.getElementById('btn-quick-sos').addEventListener('click', () => navigate('urgencia'));
  document.getElementById('btn-theme').addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    applyTheme(current === 'dark' ? 'light' : 'dark', true);
  });

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => navigate(btn.dataset.view));
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  initTheme();
  render();
})();
