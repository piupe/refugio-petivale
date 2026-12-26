(function () {
  const AGREEMENT_STORAGE_KEY = 'refugio_cercanos_agreements_v1';

  const SITUATIONS = [
    {
      id: 'rabia',
      short: 'Rabia o desborde',
      title: 'Rabia al tope o desborde por sobrecarga',
      tone: 'urgent',
      happening: 'El cuerpo de Vale superó su límite (calor, ruido, preguntas, invalidación o tensión acumulada) y disparó adrenalina pura. No está manipulando ni eligiendo pelear: su sistema nervioso está en alarma máxima.',
      doList: [
        'Baja el volumen de tu voz, baja la luz o el ruido del lugar y evita que haya varias personas hablándole a la vez.',
        'Cero preguntas largas ni intentos de «razonar» ahora. Dale espacio físico seguro para que baje la descarga.',
        'Respeta la regla biológica de los 20 minutos: la adrenalina tarda al menos 15 a 20 minutos en bajar antes de poder conversar con claridad.',
        'Si el tono cruza tu límite (gritos o palabras hirientes), aplica una pausa breve y firme con hora de regreso en vez de gritar de vuelta.'
      ],
      dontList: [
        'No la sigas por la casa explicando tu punto cuando pidió parar o espacio.',
        'No hagas preguntas abiertas en caliente («¿por qué te pones así?», «¿qué te pasa ahora?»).',
        'No minimices («estás exagerando», «no es para tanto») ni exijas contacto visual.'
      ],
      phrase: 'Voy a bajar el ruido y darte espacio ahora. No tienes que explicarme nada en este minuto. Cuando baje la ola, retomamos con calma o por escrito.'
    },
    {
      id: 'apagon',
      short: 'Apagón o cama',
      title: 'Apagón, silencio repentino o días en cama',
      tone: 'slate',
      happening: 'Ante sobrecarga extrema o agotamiento profundo, el cerebro entra en modo ahorro: cuesta hablar, responder mensajes o levantarse. No es flojera, desinterés ni enojo contigo.',
      doList: [
        'Quita toda exigencia de conversar o dar explicaciones largas.',
        'Ofrece opciones cerradas y simples de 1 toque (ej.: «¿prefieres agua, algo fácil de comer o silencio?»).',
        'Deja algo práctico resuelto sin sermón (un vaso de agua, comida sencilla, bajar persianas o sacar a pasear a su mascota si corresponde).',
        'Si quiere compañía, estar en silencio viendo algo o en la misma pieza ya sostiene muchísimo.'
      ],
      dontList: [
        'No interpretes el silencio o los monosílabos como rechazo personal ni mala educación.',
        'No des charlas motivacionales ni frases cliché («tú puedes», «ponle ganas», «sal de la cama»).',
        'No tomes un «sí» dicho en piloto automático o agotamiento como un compromiso real.'
      ],
      phrase: 'No hace falta que me contestes largo ni que conversemos hoy. Te dejé agua y algo simple. Si prefieres silencio o compañía sin hablar, mándame solo un número: 1 (sola) o 2 (acompañada en silencio).'
    },
    {
      id: 'urgencia',
      short: 'Riesgo o daño',
      title: 'Urgencia de autolesión, riesgo o mal uso de remedios',
      tone: 'urgent',
      happening: 'Cuando el malestar interno es muy difuso e intenso, el impulso de dolor físico o sedación aparece como un intento desesperado de cortar la angustia rápido (no para llamar la atención).',
      doList: [
        'Mantén un tono sereno y práctico. Agradece que avisó en vez de quedarse sola.',
        'Acompaña de a bloques cortos de 15 minutos sin interrogatorios ni sermones. Sugiere algo físico seguro (agua fría en la cara, hielo en la mano, sentarse acompañada).',
        'Si ya hubo una herida, ayuda a limpiarla y cuidarla con calma, sin dramatizar ni retar.',
        'Si notas riesgo de tomar pastillas extra o suspender remedios de golpe, acompaña con respeto para evitarlo (sin esconderlos como castigo) y avisen al equipo tratante.',
        'Si hay peligro físico inmediato o sientes que no puedes sostener la situación a solas, acudan a urgencias o llama al *4141 (gratis, 24 horas en Chile; también orientan a familiares).'
      ],
      dontList: [
        'No la retes, no le hagas sentir culpa («mira cómo nos haces sufrir») ni la amenaces.',
        'No la obligues a explicar «por qué» en medio del pico de angustia.',
        'No la dejes sola si envió Código Rojo o expresó que no está segura.'
      ],
      phrase: 'Gracias por avisarme. No te voy a retar ni hacer preguntas largas. Estoy contigo ahora; no tenemos que resolver nada hoy, solo pasar estos próximos 15 minutos.'
    },
    {
      id: 'duelo',
      short: 'Duelo o fechas',
      title: 'Duelo, aniversarios y recuerdos dolorosos',
      tone: 'plum',
      happening: 'El duelo neurodivergente suele sentirse mucho en el cuerpo (pesadez, fatiga extrema, irritabilidad, desorden de rutinas) o aparecer días después. No siempre se ve como llanto social.',
      doList: [
        'Valida que el cansancio extremo, la rabia o no querer conversar también son formas reales de duelo.',
        'En fechas sensibles o aniversarios, ayuda a bajar las exigencias sociales y protege sus espacios de calma.',
        'Ofrece ayuda concreta en lo cotidiano (comida simple, resolver un trámite o acompañarla sin pedir conversación).'
      ],
      dontList: [
        'No minimices el dolor («ya pasó harto tiempo», «tienes que dar vuelta la página», «hay cosas peores»).',
        'No la presiones a asistir a celebraciones o nacimientos si ese día remueve demasiado.',
        'No exijas que demuestre tristeza de una forma específica.'
      ],
      phrase: 'Sé que hoy es un día pesado. No tienes que disimular ni explicar nada. Si quieres silencio, que te lleve algo para comer o simplemente estar sin hablar, dime nomás.'
    },
    {
      id: 'juntas',
      short: 'Juntas y terapia',
      title: 'Juntas familiares, lugares con gente o al salir de terapia',
      tone: 'warm',
      happening: 'El ruido, varias conversaciones a la vez, el calor y esforzarse por «actuar normal» drenan la energía muy rápido. Salir de terapia también deja el sistema nervioso cansado y sensible.',
      doList: [
        'Antes de una junta, acuerden un tiempo estimado y una señal discreta de salida (ej. un punto por WhatsApp o un gesto).',
        'Si Vale hace la señal, cúmplela al tiro y sin reclamos: saber que tiene salida asegurada baja muchísimo su angustia previa.',
        'Justo al salir de terapia, regálale silencio, agua o un tema liviano. Deja que ella cuente solo si quiere y cuando tenga energía.'
      ],
      dontList: [
        'No insistas con «quédate un ratito más, no seas pesada» cuando ya dio la señal de saturación.',
        'No la interrogues al salir de la psicóloga («¿qué te dijo?», «¿por qué lloraste?», «¿hablaron de mí?»).',
        'No la expongas ni hagas bromas sobre su cansancio delante de otras personas.'
      ],
      phrase: 'Si en la junta te empiezas a saturar, hazme la señal y nos vamos al tiro sin drama. Y cuando salgas de terapia no te voy a preguntar nada salvo que tú quieras contar.'
    },
    {
      id: 'rebote',
      short: 'Autocrítica o rebote',
      title: 'Autocrítica dura o rechazo al cariño (efecto rebote)',
      tone: 'sage',
      happening: 'Cerca de la mitad de los adultos autistas con historias difíciles sienten incomodidad, vergüenza o rechazo justo cuando reciben cariño o elogios. A veces responde seca o con humor ácido para protegerse.',
      doList: [
        'No te lo tomes como ofensa personal ni falta de afecto hacia ti.',
        'Cambia los discursos emotivos largos por gestos prácticos concretos y breves (traer un café/agua, resolver algo puntual, humor directo).',
        'Cuando se ataque con frases duras («soy un problema», «todo lo arruino»), responde sobrio y concreto, sin pelear ni exagerar.'
      ],
      dontList: [
        'No la hagas sentir culpable por no saber agradecer («con todo lo que hago por ti y me respondes así»).',
        'No uses frases cursis ni discutas largo para «convencerla» de que se quiera.'
      ],
      phrase: 'No tienes que decir nada bonito ni agradecer. Solo quería dejarte esto listo y que sepas que sigo aquí para lo práctico.'
    },
    {
      id: 'compras',
      short: 'Compras o exigencias',
      title: 'Compras compulsivas, exigencias inmediatas o amenaza de desregulación ante un «no»',
      tone: 'warm',
      happening: 'Cuando hay angustia, vacío o pendientes pesados que abruman, comprar algo o exigir una solución «ya» busca un alivio rápido. Si escucha un «no», la frustración sube de golpe y puede amenazar con desregularse para evitar ese malestar.',
      doList: [
        'Sostén el «no» con voz tranquila, firme y corta. Dar diez explicaciones largas solo alarga la discusión.',
        'Separa contención de límite: «Te acompaño si sientes que te estás desregulando, pero la respuesta sobre comprar o hacer esto hoy sigue siendo no».',
        'Aplica la regla de estacionar 48 horas: «Anótalo en tu lista de espera; hoy no se decide ni se compra».',
        'Cuando baje la intensidad, devuelve el foco a 1 sola prioridad concreta que sí toca resolver primero (gastos básicos, trámites o responsabilidades pendientes).',
        'Si la amenaza escala a riesgo físico real, activa el protocolo de seguridad (acompañamiento, equipo tratante o *4141), pero nunca resuelvas una amenaza cediendo a la compra.'
      ],
      dontList: [
        'No cedas ni compres por miedo a que se desregule: eso entrena el ciclo sin querer y te deja endeudado, agotado y con rencor.',
        'No discutas en círculos ni intentes convencerla con discursos largos en medio del impulso.',
        'No la humilles, no la trates de «caprichosa» ni le saques en cara favores antiguos.'
      ],
      phrase: 'Entiendo que te frustre que te diga que no ahora. No se puede tener todo al tiro y primero hay que resolver lo pendiente. Si necesitas que te acompañe a bajar la ola, estoy aquí, pero esta compra queda estacionada y hoy no se hace.'
    }
  ];

  const UNDERSTAND_KEYS = [
    {
      title: '1. No es frialdad ni dramatismo: es volumen alto sin filtro',
      desc: 'Cerca de 1 de cada 2 adultos autistas tiene dificultad para identificar o nombrar con exactitud lo que siente en el momento, pero por dentro suele sentir el malestar propio y ajeno con enorme intensidad.'
    },
    {
      title: '2. Por qué a veces parece pasar «de 0 a 100»',
      desc: '3 de cada 4 notan tarde las señales tempranas del cuerpo (calor, hambre, cansancio, molestia leve). Si además aguanta para no incomodar, la tensión se acumula en silencio hasta explotar de golpe.'
    },
    {
      title: '3. Dos estilos distintos de comunicación (Doble Empatía)',
      desc: 'Vale procesa de forma literal y directa. Un comentario con doble sentido, una pregunta en cadena o un consejo no pedido pueden sentirse como ataque o presión aunque tu intención sea ayudar.'
    },
    {
      title: '4. Mensajes escritos cortos le ayudan 10 veces más que llamadas',
      desc: 'Las llamadas telefónicas sin aviso y los audios largos sobrecargan rápido. Un WhatsApp breve, claro y con opciones concretas le permite responder sin colapsar.'
    },
    {
      title: '5. Traumas cotidianos también dejan huella real',
      desc: 'El rechazo repetido, sentirse excluida o que invaliden su dolor pueden disparar alarmas tan intensas como un peligro físico. Validar primero baja la alerta mucho más rápido que discutir.'
    }
  ];

  const BOUNDARY_SCRIPTS = [
    {
      id: 'b-gritos',
      title: '1. Ante gritos o tono hiriente (en caliente, con hora de vuelta)',
      when: 'Para frenar una escalada sin abandonar ni entrar en pelea.',
      text: 'Te quiero y me importa lo que pasa, pero no puedo seguir conversando con gritos. Voy a salir 30 minutos para que bajemos los dos y a las [HORA] retomamos por escrito o más tranquilos.'
    },
    {
      id: 'b-descanso',
      title: '2. Cuidar tu propio descanso y horarios',
      when: 'Para no quemarte y evitar que Vale piense que estás enojado.',
      text: 'Hoy necesito descansar y voy a apagar el teléfono a las [HORA]. No estoy enojado contigo ni pasa nada malo entre nosotros; mañana a las [HORA] te escribo.'
    },
    {
      id: 'b-rol',
      title: '3. Marcar tu rol (familiar, pareja o amigo — no terapeuta)',
      when: 'Cuando el tema requiere acompañamiento clínico o ajuste de medicación.',
      text: 'Te puedo acompañar y ayudar con algo práctico ahora, pero yo no puedo reemplazar a tu psicóloga ni decidir sobre tus remedios. Anotemos esto tal cual para que lo lleves a tu próxima consulta.'
    },
    {
      id: 'b-noche',
      title: '4. Pausar discusiones repetitivas o decisiones de madrugada',
      when: 'Cuando el cansancio nocturno empeora la angustia o la impulsividad.',
      text: 'Ahora de noche estamos los dos cansados y esto nos va a desgastar más. Dejemos esta decisión estacionada hasta mañana con luz del día y ahí lo vemos con calma.'
    },
    {
      id: 'b-reparar',
      title: '5. Reparar al día siguiente después de una explosión',
      when: 'En calma: cuidar tu dignidad sin guardar rencor eterno ni hacer como que no pasó nada.',
      text: 'Entiendo que ayer estabas muy saturada y no te voy a tratar mal por eso. Al mismo tiempo, me dolió la forma en que me hablaste. Necesito que acordemos usar la pausa antes de llegar a ese punto.'
    },
    {
      id: 'b-compras',
      title: '6. Decir «no» a una compra compulsiva o exigencia inmediata',
      when: 'Para poner freno tranquilo, evitar gastos innecesarios y volver a las prioridades reales.',
      text: 'Te escucho y sé que lo quieres ahora, pero no se puede tener todo al tiro ni corresponde hacer ese gasto hoy. Anótalo para mirarlo en 48 horas; ahora toca enfocarse primero en [pendiente concreto].'
    },
    {
      id: 'b-amenaza',
      title: '7. Responder si amenaza con desregularse cuando dices «no»',
      when: 'Para acompañar la emoción sin ceder el límite por miedo.',
      text: 'Entiendo que este no te dé mucha frustración. Si necesitas un rato para regularte o que te acompañe en silencio, cuenta conmigo; pero desregularte no va a cambiar la decisión de hoy.'
    }
  ];

  const AGREEMENT_ITEMS = [
    { id: 'a1', label: 'Acordamos el canal preferido en días difíciles (mensajes escritos cortos en vez de llamadas sorpresa).' },
    { id: 'a2', label: 'Revisamos juntos qué significa Código Naranja (distracción, cero consejos) y Código Rojo (acompañamiento directo, sin retos).' },
    { id: 'a3', label: 'Acordamos que cualquiera de los dos puede pedir una pausa con hora de regreso sin que eso signifique abandono ni desprecio.' },
    { id: 'a4', label: 'Definimos una señal discreta de salida para juntas familiares o lugares con mucha gente.' },
    { id: 'a5', label: 'Acordamos respetar silencio o tema liviano justo después de sus sesiones de terapia.' },
    { id: 'a6', label: 'Acordamos reglas claras sobre compras, pedidos inmediatos y prioridades (estacionar gastos 48 horas y resolver lo pendiente primero).' },
    { id: 'a7', label: 'Sabemos quién más está en la red cercana para apoyarnos y no cargar una sola persona 24/7.' }
  ];

  function loadCheckedAgreements() {
    try {
      const raw = localStorage.getItem(AGREEMENT_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveCheckedAgreements(list) {
    try {
      localStorage.setItem(AGREEMENT_STORAGE_KEY, JSON.stringify(list));
    } catch (_) {}
  }

  const state = {
    tab: 'crisis',
    situationId: 'rabia',
    agreementsDone: loadCheckedAgreements()
  };

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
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

  function initTheme() {
    const pref = localStorage.getItem('refugio_petivale_theme');
    const hour = new Date().getHours();
    const isNight = hour >= 21 || hour < 7;
    applyTheme(pref || (isNight ? 'dark' : 'light'), false);
  }

  function applyTheme(theme, persist) {
    document.documentElement.setAttribute('data-theme', theme);
    const label = document.getElementById('theme-label');
    if (label) label.textContent = theme === 'dark' ? 'Día' : 'Noche';
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', theme === 'dark' ? '#161215' : '#EF7EAA');
    if (persist) localStorage.setItem('refugio_petivale_theme', theme);
  }

  function setTab(tab) {
    state.tab = tab;
    document.querySelectorAll('.bottom-nav .nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });
    render();
    window.scrollTo({ top: 0, behavior: 'auto' });
    const main = document.getElementById('cercanos-main');
    if (main) main.focus({ preventScroll: true });
  }

  function renderCrisis() {
    const active = SITUATIONS.find((s) => s.id === state.situationId) || SITUATIONS[0];

    return `
      <div class="stack">
        <div class="view-header">
          <h1 class="view-title">Cómo acompañar en cada situación</h1>
          <p class="view-sub">Guía rápida y concreta para familiares y amigos de Vale. Sin sermones ni tecnicismos: qué ayuda de verdad y qué conviene evitar.</p>
        </div>

        <div class="card card-pink">
          <h2 class="section-title">Si Vale te manda un código por WhatsApp</h2>
          <div class="two-col" style="margin-top: 8px;">
            <div class="edu-col-box" style="border-color: var(--warm-border);">
              <strong style="color: var(--warm);">Código Naranja</strong>
              <p class="small-note" style="margin-top: 4px;">Está muy sobrecargada. Pide <strong>distracción concreta</strong> (memes, chisme, hablar de otro tema). <strong>Cero consejos, cero sermones y cero preguntas largas.</strong></p>
            </div>
            <div class="edu-col-box" style="border-color: var(--urgent-border);">
              <strong style="color: var(--urgent);">Código Rojo</strong>
              <p class="small-note" style="margin-top: 4px;">No se siente segura sola ahora. Pide <strong>acompañamiento directo</strong> (presencia o mensajes seguidos), <strong>sin retos ni interrogatorios</strong>, avanzando de a 15 minutos.</p>
            </div>
          </div>
        </div>

        <div class="card">
          <h2 class="section-title">Elige qué está pasando ahora</h2>
          <p class="small-note">Toca la situación más parecida para ver los pasos claros y una frase lista:</p>
          <div class="chip-grid">
            ${SITUATIONS.map((s) => `
              <button class="chip ${s.id === active.id ? 'selected' : ''}" data-sit="${s.id}" type="button">${escapeHtml(s.short)}</button>
            `).join('')}
          </div>
        </div>

        <div class="card card-${active.tone}">
          <h2 class="section-title">${escapeHtml(active.title)}</h2>
          <p style="font-size: 0.9rem; margin-top: 6px;"><strong>Qué está pasando:</strong> ${escapeHtml(active.happening)}</p>

          <div class="two-col" style="margin-top: 12px;">
            <div class="edu-col-box edu-col-yes">
              <strong style="color: var(--sage);">Qué SÍ hacer ahora</strong>
              <ul class="list-clean">
                ${active.doList.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
              </ul>
            </div>
            <div class="edu-col-box edu-col-no">
              <strong style="color: var(--urgent);">Qué NO hacer (aunque sea con buena intención)</strong>
              <ul class="list-clean">
                ${active.dontList.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
              </ul>
            </div>
          </div>

          <div class="edu-wave-detail" style="margin-top: 12px;">
            <div class="edu-wave-sub">Frase literal que sirve</div>
            <p style="font-size: 0.9rem; margin-top: 4px;">«${escapeHtml(active.phrase)}»</p>
            <div class="btn-row">
              <button class="btn btn-primary" data-copy-phrase="${active.id}" type="button">Copiar frase</button>
              <a class="btn" href="https://wa.me/?text=${encodeURIComponent(active.phrase)}" target="_blank" rel="noopener">Enviar por WhatsApp</a>
            </div>
          </div>
        </div>

        <div class="card">
          <h2 class="section-title">Si necesitas orientación profesional en crisis (Chile)</h2>
          <p class="small-note">
            Si hay riesgo físico inmediato o nadie de la red puede sostener la situación en ese minuto, acudan a un servicio de urgencia o llama gratis a la línea <a href="tel:*4141" style="color: var(--pink-deep); font-weight: 700;">*4141</a> (24 horas, confidencial; también orientan a familiares y amigos).
          </p>
        </div>
      </div>
    `;
  }

  function renderEntender() {
    return `
      <div class="stack">
        <div class="view-header">
          <h1 class="view-title">Entender cómo funciona su mente</h1>
          <p class="view-sub">Cinco claves basadas en evidencia científica que evitan malentendidos y bajan mucho el desgaste de todos.</p>
        </div>

        <div class="card card-pink">
          <div class="stack" style="gap: 10px;">
            ${UNDERSTAND_KEYS.map((k) => `
              <div class="item-row">
                <strong style="font-size: 0.94rem;">${escapeHtml(k.title)}</strong>
                <p class="small-note" style="margin-top: 3px;">${escapeHtml(k.desc)}</p>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card card-sage">
          <h2 class="section-title">Reglas simples para el día a día</h2>
          <div class="two-col">
            <div class="edu-col-box edu-col-yes">
              <strong style="color: var(--sage);">Suele funcionar muy bien</strong>
              <ul class="list-clean">
                <li>Ser literal y directo: decir exactamente qué necesitas o qué puedes ofrecer, sin indirectas.</li>
                <li>Avisar cambios de plan con tiempo cuando sea posible.</li>
                <li>Dar opciones cerradas («¿prefieres A o B?») cuando esté cansada.</li>
                <li>Ofrecer gestos concretos (agua, comida simple, paseo, silencio acompañado).</li>
              </ul>
            </div>
            <div class="edu-col-box edu-col-no">
              <strong style="color: var(--urgent);">Suele saturar o activar defensa</strong>
              <ul class="list-clean">
                <li>Llamar por teléfono sin avisar para conversar temas pesados.</li>
                <li>Hacer muchas preguntas seguidas esperando que explique qué siente.</li>
                <li>Asumir que su cara seria o su silencio significan enojo contigo.</li>
                <li>Usar frases hechas de autoayuda o minimizar su agotamiento.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderLimites() {
    return `
      <div class="stack">
        <div class="view-header">
          <h1 class="view-title">Cómo poner límites sanos sin romper el vínculo</h1>
          <p class="view-sub">Cuidar a alguien que quieres no significa aguantar maltrato ni borrarte a ti mismo.</p>
        </div>

        <div class="card card-slate">
          <h2 class="section-title">Regla de oro: los límites claros dan más seguridad</h2>
          <p style="font-size: 0.9rem;">
            Para una mente literal, <strong>adivinar si el otro está enojado o aguantando en silencio genera mucha más angustia</strong> que escuchar un límite honesto y predecible.
          </p>
          <div class="two-col" style="margin-top: 10px;">
            <div class="edu-col-box edu-col-no">
              <strong>Dos extremos que desgastan</strong>
              <ul class="list-clean">
                <li><strong>Aguantar todo callado por miedo a que explote:</strong> terminas quemado y explotando tú de golpe.</li>
                <li><strong>Poner límites en medio de la crisis con gritos o amenazas:</strong> dispara pánico de rechazo y empeora todo.</li>
              </ul>
            </div>
            <div class="edu-col-box edu-col-yes">
              <strong>El camino sano en dos tiempos</strong>
              <ul class="list-clean">
                <li><strong>En caliente:</strong> límite corto y físico, sin sermón, dejando claro cuándo vuelven a hablar.</li>
                <li><strong>En calma (al día siguiente):</strong> acuerdo concreto en 3 pasos, sin insultos ni etiquetas globales.</li>
              </ul>
            </div>
          </div>
        </div>

        <div class="card">
          <h2 class="section-title">Fórmula simple en 3 pasos (para hablar en calma)</h2>
          <ol class="list-clean">
            <li><strong>Hecho concreto:</strong> describe solo lo que pasó (evita «siempre arruinas todo» o «eres imposible»).</li>
            <li><strong>Tu límite claro:</strong> di exactamente qué sí puedes y qué no puedes hacer.</li>
            <li><strong>Continuidad del vínculo:</strong> deja explícito que poner un límite no significa dejar de quererla ni abandonarla.</li>
          </ol>
        </div>

        <div class="card card-urgent">
          <h2 class="section-title">Contener sin ceder: cuando un «no» trae amenaza de desregulación</h2>
          <p style="font-size: 0.9rem;">
            Ante exigencias inmediatas o compras impulsivas, el error más desgastante es ceder por miedo a una crisis. La regla práctica es simple: <strong>acompañas la emoción, pero mantienes firme el límite</strong>.
          </p>
          <ul class="list-clean">
            <li><strong>«No» breve y repetido con calma:</strong> no te enredes justificando mil veces. Decir lo mismo con tono sereno quita combustible a la escalada.</li>
            <li><strong>Estacionar 48 horas:</strong> decir «anótalo y lo miramos en dos días» valida el deseo sin comprar en caliente.</li>
            <li><strong>Volver a lo concreto que toca resolver:</strong> cuando baje la ola, ayuda a elegir <strong>un solo pendiente real</strong> (cuentas, trámites, trabajo o descanso) en vez de tapar la ansiedad comprando.</li>
          </ul>
        </div>

        <div class="card">
          <h2 class="section-title">7 límites concretos ya redactados</h2>
          <p class="small-note">Puedes copiarlos o adaptarlos con tus propias palabras:</p>
          <div class="stack" style="gap: 10px; margin-top: 12px;">
            ${BOUNDARY_SCRIPTS.map((b) => `
              <div class="edu-help-card">
                <strong style="font-size: 0.94rem;">${escapeHtml(b.title)}</strong>
                <div class="small-note" style="margin-top: 2px;">${escapeHtml(b.when)}</div>
                <div class="preview-box" style="margin-top: 8px;">${escapeHtml(b.text)}</div>
                <div class="btn-row" style="margin-top: 8px;">
                  <button class="btn" data-copy-bound="${b.id}" type="button">Copiar límite</button>
                  <a class="btn btn-primary" href="https://wa.me/?text=${encodeURIComponent(b.text)}" target="_blank" rel="noopener">Abrir en WhatsApp</a>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card card-warm">
          <h2 class="section-title">Cuidarte tú también (para no quemarte)</h2>
          <ul class="list-clean">
            <li><strong>Nadie puede sostener 24/7 a solas:</strong> repartir el apoyo entre familia, pareja, amigos y equipo profesional cuida a Vale y te cuida a ti.</li>
            <li><strong>Tu rol no es ser psicólogo ni médico:</strong> acompañar, escuchar y poner límites sanos es tu parte; el tratamiento clínico corresponde a sus especialistas.</li>
            <li><strong>No necesitas hacerlo perfecto:</strong> si un día te saturaste y respondiste mal, pedir disculpas concretas en calma modela exactamente cómo se repara un vínculo.</li>
          </ul>
        </div>
      </div>
    `;
  }

  function renderAcuerdos() {
    const done = state.agreementsDone;
    const count = AGREEMENT_ITEMS.filter((a) => done.includes(a.id)).length;
    const pct = Math.round((count / AGREEMENT_ITEMS.length) * 100);
    const draftMsg = [
      'Hola Vale, estuve leyendo la guía para acompañarte mejor. Cuando tengas un día tranquilo, ¿podemos dejar acordados estos puntos simples?',
      '',
      '1. Qué canal prefieres cuando estás saturada (mensajes cortos vs. llamadas).',
      '2. Qué necesitas que haga exactamente si mandas Código Naranja o Código Rojo.',
      '3. Cómo pedimos una pausa con hora de vuelta sin pensar que el otro está enojado.',
      '4. Qué señal discreta usamos si te saturas en una junta o lugar con gente.',
      '5. Cómo prefieres que te acompañe justo al salir de terapia.',
      '6. Cómo manejamos compras impulsivas o pedidos urgentes (estacionar 48 horas y priorizar lo que toca resolver primero).'
    ].join('\n');

    return `
      <div class="stack">
        <div class="view-header">
          <h1 class="view-title">Acuerdos para conversar en calma</h1>
          <p class="view-sub">Los mejores planes se arman un día tranquilo, nunca en medio de una pelea o crisis.</p>
        </div>

        <div class="card card-sage">
          <div class="row-between">
            <h2 class="section-title">Lista de acuerdos claros</h2>
            <strong style="color: var(--sage);">${count}/${AGREEMENT_ITEMS.length}</strong>
          </div>
          <p class="small-note">Marca los que ya conversaron (se guarda solo en tu teléfono):</p>
          <div class="progress-track" style="margin-top: 10px;">
            <div class="progress-fill" style="width: ${pct}%; background: var(--sage);"></div>
          </div>
          <div class="check-list">
            ${AGREEMENT_ITEMS.map((item) => {
              const checked = done.includes(item.id);
              return `
                <label class="check-item ${checked ? 'checked' : ''}">
                  <input type="checkbox" data-agree="${item.id}" ${checked ? 'checked' : ''}>
                  <span style="font-size: 0.88rem;">${escapeHtml(item.label)}</span>
                </label>
              `;
            }).join('')}
          </div>
          <div class="btn-row">
            <button id="btn-copy-agree-msg" class="btn btn-primary" type="button">Copiar mensaje para proponer acuerdos</button>
            <a class="btn" href="https://wa.me/?text=${encodeURIComponent(draftMsg)}" target="_blank" rel="noopener">Mandar por WhatsApp</a>
          </div>
        </div>

        <div class="card card-pink">
          <h2 class="section-title">Herramienta principal de Vale</h2>
          <p class="small-note">Esta guía es el espacio para familiares y amigos. Si quieres conocer o abrir la herramienta personal de Vale (Refugio Petivale):</p>
          <div class="btn-row">
            <a class="btn" href="./index.html">Abrir Refugio Petivale</a>
            <button id="btn-copy-this-link" class="btn" type="button">Copiar enlace de esta guía</button>
          </div>
        </div>
      </div>
    `;
  }

  function render() {
    const main = document.getElementById('cercanos-main');
    if (!main) return;
    if (state.tab === 'crisis') main.innerHTML = renderCrisis();
    else if (state.tab === 'entender') main.innerHTML = renderEntender();
    else if (state.tab === 'limites') main.innerHTML = renderLimites();
    else main.innerHTML = renderAcuerdos();
    bindEvents();
  }

  function bindEvents() {
    document.querySelectorAll('[data-sit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.situationId = btn.dataset.sit;
        render();
      });
    });

    document.querySelectorAll('[data-copy-phrase]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = SITUATIONS.find((s) => s.id === btn.dataset.copyPhrase);
        if (found) copyText(found.phrase);
      });
    });

    document.querySelectorAll('[data-copy-bound]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = BOUNDARY_SCRIPTS.find((b) => b.id === btn.dataset.copyBound);
        if (found) copyText(found.text);
      });
    });

    document.querySelectorAll('[data-agree]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const id = cb.dataset.agree;
        if (cb.checked && !state.agreementsDone.includes(id)) {
          state.agreementsDone.push(id);
        } else if (!cb.checked) {
          state.agreementsDone = state.agreementsDone.filter((x) => x !== id);
        }
        saveCheckedAgreements(state.agreementsDone);
        render();
      });
    });

    const copyAgreeBtn = document.getElementById('btn-copy-agree-msg');
    if (copyAgreeBtn) {
      copyAgreeBtn.addEventListener('click', () => {
        const txt = [
          'Hola Vale, estuve leyendo la guía para acompañarte mejor. Cuando tengas un día tranquilo, ¿podemos dejar acordados estos puntos simples?',
          '',
          '1. Qué canal prefieres cuando estás saturada (mensajes cortos vs. llamadas).',
          '2. Qué necesitas que haga exactamente si mandas Código Naranja o Código Rojo.',
          '3. Cómo pedimos una pausa con hora de vuelta sin pensar que el otro está enojado.',
          '4. Qué señal discreta usamos si te saturas en una junta o lugar con gente.',
          '5. Cómo prefieres que te acompañe justo al salir de terapia.',
          '6. Cómo manejamos compras impulsivas o pedidos urgentes (estacionar 48 horas y priorizar lo que toca resolver primero).'
        ].join('\n');
        copyText(txt);
      });
    }

    const copyLinkBtn = document.getElementById('btn-copy-this-link');
    if (copyLinkBtn) {
      copyLinkBtn.addEventListener('click', () => copyText(window.location.href));
    }
  }

  document.getElementById('btn-cercanos-brand').addEventListener('click', () => setTab('crisis'));
  document.getElementById('btn-jump-crisis').addEventListener('click', () => {
    state.situationId = 'urgencia';
    setTab('crisis');
  });
  document.getElementById('btn-theme').addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    applyTheme(current === 'dark' ? 'light' : 'dark', true);
  });

  document.querySelectorAll('.bottom-nav .nav-item').forEach((btn) => {
    btn.addEventListener('click', () => setTab(btn.dataset.tab));
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  initTheme();
  render();
})();
