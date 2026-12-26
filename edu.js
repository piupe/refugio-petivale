(function () {
  const MYTHS = [
    {
      myth: '«Soy fría o no sé sentir»',
      truth: 'Muchas veces pasa lo contrario: sientes el malestar propio y ajeno a volumen demasiado alto, pero cuesta filtrarlo o ponerle una palabra exacta.'
    },
    {
      myth: '«Solo los accidentes extremos cuentan como trauma»',
      truth: 'El rechazo repetido, la invalidación, el acoso y los quiebres bruscos de vínculos o rutinas dejan huellas de estrés postraumático igual de reales.'
    },
    {
      myth: '«Quedarme en blanco o en cama es flojera»',
      truth: 'El silencio repentino, la parálisis y el cansancio extremo son respuestas de protección del sistema nervioso cuando la carga superó tu límite.'
    },
    {
      myth: '«Si volví a sentirme mal, no serví para la terapia»',
      truth: 'Los estudios muestran que las herramientas se debilitan si no se refrescan cada cierto tiempo. Practicar 2 minutos en calma es mantención, no fracaso.'
    }
  ];

  const PROPORTIONS = [
    {
      label: 'Dificultad para identificar o nombrar emociones',
      autisticPct: 50,
      generalPct: 5,
      summary: '1 de cada 2 adultos autistas (vs. 1 de cada 20 en población general). No es falta de ganas: es cómo procesa el cerebro.'
    },
    {
      label: 'Confusión con señales internas del cuerpo',
      autisticPct: 74,
      generalPct: 22,
      summary: '3 de cada 4 notan tarde el hambre, la fatiga, el calor o la tensión, recién cuando ya están al límite.'
    },
    {
      label: 'Secuelas de estrés postraumático',
      autisticPct: 38,
      generalPct: 4,
      summary: 'Entre 3 y 4 de cada 10 adultos autistas (casi 10 veces más), con mayor impacto en mujeres autistas.'
    },
    {
      label: 'Urgencias de daño físico en menos de 1 hora',
      autisticPct: 75,
      generalPct: null,
      summary: '3 de cada 4 episodios ocurren antes de 1 hora desde que sube el pico. Por eso sostener 15 minutos sin actuar cambia tanto.'
    }
  ];

  const WAVE_STEPS = [
    {
      step: 1,
      title: 'Disparador',
      short: 'Algo enciende la alarma',
      detail: 'Puede ser calor, ruido, un comentario que invalida, sensación de rechazo, un cambio imprevisto o un recuerdo de pérdida.',
      actionLabel: 'Bajar estímulos ahora',
      targetView: 'saturacion'
    },
    {
      step: 2,
      title: 'Cuerpo encendido',
      short: 'Señal física sin nombre claro',
      detail: 'El corazón se acelera, aprieta el pecho o sube la rabia, pero cuesta distinguir si es pena, miedo, hambre o saturación.',
      actionLabel: 'Mirar señales del cuerpo',
      targetView: 'cuerpo'
    },
    {
      step: 3,
      title: 'Cabeza dando vueltas',
      short: 'Rumiación o rabia en aumento',
      detail: 'Los pensamientos repiten la escena una y otra vez. Si respondes o discutes aquí, la adrenalina sube todavía más.',
      actionLabel: 'Ir al freno de rabia',
      targetView: 'conflicto'
    },
    {
      step: 4,
      title: 'Impulso al límite',
      short: 'Ganas de cortar el dolor o apagarse',
      detail: 'El cerebro busca un alivio inmediato: lastimarse para tapar el dolor emocional con uno físico, tomar pastillas de más o desaparecer.',
      actionLabel: 'Abrir Urgencia (15 min)',
      targetView: 'urgencia'
    },
    {
      step: 5,
      title: 'Alivio breve y culpa',
      short: 'El ciclo intenta repetirse',
      detail: 'El alivio dura poco y después aparece culpa dura. Revisar lo que pasó en calma (sin retos) ayuda a preparar mejor el plan.',
      actionLabel: 'Ajustar plan en calma',
      targetView: 'calma'
    }
  ];

  const HELP_MENU = [
    {
      id: 'silencio',
      title: '1. Compañía en silencio (sin hablar)',
      when: 'Cuando estar sola pesa, pero conversar te agota o te deja sin palabras.',
      text: 'Hola, hoy estoy sobrecargada y no me da para conversar. ¿Puedes acompañarme un rato viendo algo o en silencio, sin preguntarme qué me pasa?'
    },
    {
      id: 'distraccion',
      title: '2. Distracción total (sacarme de la cabeza)',
      when: 'Cuando la cabeza no para de repetir lo mismo y necesitas cambiar de canal.',
      text: 'Necesito apagar la cabeza un rato. ¿Me cuentas un chisme, me mandas memes o hablamos de cualquier otra cosa? Cero consejos hoy, porfa.'
    },
    {
      id: 'practica',
      title: '3. Ayuda práctica con una sola cosa',
      when: 'Cuando el bloqueo te impide arrancar con comida, un trámite o el orden.',
      text: 'Hoy estoy sin energía y bloqueada. ¿Me podrías ayudar con una cosa puntual (traer algo simple para comer, acompañarme a un trámite o ordenar 15 minutos)?'
    },
    {
      id: 'escucha',
      title: '4. Solo leerme sin intentar arreglarlo',
      when: 'Cuando necesitas botar rabia o pena sin recibir sermones ni soluciones rápidas.',
      text: 'Necesito botar algo que me dio mucha rabia o pena. No busco soluciones ahora ni que me digan qué hacer, solo que me leas y me digas que me entendiste.'
    },
    {
      id: 'escudo',
      title: '5. Escudo en una junta o lugar con gente',
      when: 'Cuando sabes que un evento familiar o social te puede drenar rápido.',
      text: 'Voy a estar un poco justa de energía en esta junta. Si te hago una señal o te mando un mensaje corto, ¿me apañas a salir a tomar aire o irnos sin drama?'
    },
    {
      id: 'presencia',
      title: '6. Presencia directa en un momento difícil',
      when: 'Cuando sientes que estar sola ahora no es seguro y no puedes explicar mucho.',
      text: 'No me siento bien estando sola ahora. No puedo explicar mucho, pero ¿puedes quedarte conmigo o escribirme seguido un rato sin retos ni preguntas largas?'
    }
  ];

  const CIRCLE_GUIDE_YES = [
    'Mandar mensajes escritos cortos en vez de llamar por teléfono sin avisar.',
    'Preguntar en concreto: «¿Quieres silencio, distracción o ayuda práctica?».',
    'Ofrecer cosas simples y físicas: un vaso de agua, algo fácil de comer o bajar la luz/ruido.',
    'Respetar una pausa o un silencio sin tomarlo como desprecio personal.',
    'Acompañar en una acción concreta (pasear a la mascota, ver algo juntas, hacer un trámite).'
  ];

  const CIRCLE_GUIDE_NO = [
    'Llamar por teléfono de sorpresa cuando estoy saturada o recién saliendo de terapia.',
    'Hacer muchas preguntas abiertas seguidas («¿pero qué tienes?», «¿por qué te pones así?»).',
    'Dar sermones largos, consejos no pedidos o frases hechas («échale ganas», «tú puedes»).',
    'Minimizar lo que duele («ya pasó», «no es para tanto», «otros están peor»).',
    'Exigir hablar y resolver todo en caliente antes de que baje la alarma física.'
  ];

  const METHODS = [
    {
      id: 'crisis',
      tier: 'autismo',
      tierLabel: 'Probado en adultos autistas',
      barPct: 92,
      title: 'Habilidades prácticas para crisis y emociones',
      barNote: 'Respaldo más sólido en adultos autistas: bajó fuertemente las urgencias de daño y redujo a la tercera parte el «no sé qué siento».',
      what: 'Entrena 4 grupos concretos de herramientas: frenar crisis desde el cuerpo (frío, movimiento breve, respiración), leer señales físicas, regular emociones y poner límites claros.',
      evidence: 'Dos ensayos grandes en adultos autistas mostraron caídas marcadas en intentos de daño, desregulación y depresión. Además, un seguimiento en vida diaria confirmó que el movimiento físico intenso breve mejora el control emocional real.',
      adapt: 'Manuales claros con poco texto, termómetros visuales, ejemplos concretos sin metáforas y recordatorios periódicos en calma.'
    },
    {
      id: 'emdr',
      tier: 'estudio',
      tierLabel: 'En estudio en autismo',
      barPct: 86,
      title: 'Reprocesar recuerdos difíciles sin contarlo todo (EMDR adaptado)',
      barNote: 'Muy buena afinidad con mentes concretas: trabaja recuerdos sensoriales sin obligarte a explicar toda la historia con palabras.',
      what: 'Combina un recuerdo doloroso con estimulación alterna (toques en hombros/manos, sonidos o mirada) para que el cerebro lo archive como algo del pasado y deje de doler como si pasara hoy.',
      evidence: 'Estudios en adultos autistas y con rasgos altos mostraron grandes reducciones en síntomas de estrés postraumático y buena seguridad. Un consenso de 103 terapeutas definió 27 adaptaciones concretas.',
      adapt: 'Usar tus palabras literales, elegir toques táctiles o sonidos si mover los ojos cansa, anclas físicas reales en vez de imaginación y gestos o palabras simples en lugar de escalas del 0 al 10.'
    },
    {
      id: 'cuerpo',
      tier: 'autismo',
      tierLabel: 'Probado en adultos autistas',
      barPct: 78,
      title: 'Entrenamiento para leer señales del cuerpo',
      barNote: 'Duplicó la recuperación frente a ansiedad en adultos autistas, con sesiones cortas y sin exigir largas conversaciones.',
      what: 'Ayuda a calibrar sensaciones físicas reales (latido, calor, presión en el pecho, hambre, tensión) y conectarlas paso a paso con una acción concreta de cuidado.',
      evidence: 'Un ensayo controlado en 121 adultos autistas casi duplicó la recuperación de ansiedad frente al grupo de comparación (31% vs. 16%), con beneficios visibles hasta un año después.',
      adapt: 'Trabajar una parte del cuerpo a la vez y usar palabras literales («pecho apretado», «calor en la cara») en vez de expresiones ambiguas.'
    },
    {
      id: 'acciones',
      tier: 'autismo',
      tierLabel: 'Probado en adultos autistas',
      barPct: 74,
      title: 'Acciones pequeñas antes que esperar ganas',
      barNote: 'Probado en más de 260 adultos autistas: hacer pasos concretos y visibles funciona mucho mejor que debatir pensamientos en abstracto.',
      what: 'En vez de esperar motivación o discutir ideas en la cabeza, ordena rutinas simples y metas muy pequeñas que devuelven sensación de avance real.',
      evidence: 'Un ensayo amplio publicado en 2026 (266 adultos autistas) confirmó su eficacia para la depresión. En contraste, las terapias puramente conversacionales suelen quedar cortas en el día a día.',
      adapt: 'Listas cerradas de pasos pequeños, apoyos visuales y enfocarse en experimentos prácticos en lugar de charlas teóricas.'
    },
    {
      id: 'presente',
      tier: 'autismo',
      tierLabel: 'Probado en adultos autistas',
      barPct: 68,
      title: 'Atención al presente sin metáforas',
      barNote: 'Reduce estrés, ansiedad y rumiación, pero sola no basta para identificar emociones: funciona mejor junto a herramientas corporales.',
      what: 'Prácticas breves para traer la mente al momento actual mirando objetos reales, sintiendo los pies en el suelo o moviendo suavemente el cuerpo.',
      evidence: 'Revisiones y ensayos en adultos autistas muestran mejoras sostenidas en ansiedad, depresión y estrés percibido (tanto en grupo como en prácticas breves guiadas).',
      adapt: 'Instrucciones literales y cortas, ojos abiertos si hay recuerdos traumáticos y nunca forzar meditaciones largas en silencio absoluto si eso aumenta la angustia.'
    },
    {
      id: 'vinculos',
      tier: 'trauma',
      tierLabel: 'Probado en trauma (adaptable)',
      barPct: 70,
      title: 'Vínculos, duelo y trato amable práctico',
      barNote: 'Muy útil cuando hay depresión junto al trauma: forzar exposición directa hace abandonar 9 veces más que partir por apoyo y presente.',
      what: 'Trabaja relaciones actuales, límites, duelo respetado a tu ritmo y autocompasión traducida en cuidados concretos, bajo el principio de la Doble Empatía (los choques son de dos estilos distintos, no culpa de una sola persona).',
      evidence: 'Respaldo alto en trauma y depresión en población general, más pilotos prometedores en adultos autistas para autocompasión práctica y trabajo con creencias viejas. En grupos adaptados, 94% se sintió cómodo.',
      adapt: 'Revisar conversaciones línea por línea, legitimar el duelo silencioso o físico, advertir del efecto rebote antes de practicar amabilidad y usar tarjetas prácticas.'
    }
  ];

  const TRANSLATIONS = [
    {
      avoid: '«Escucha qué siente tu corazón»',
      doTitle: 'Mirar señales físicas concretas',
      doDesc: 'Revisar en un minuto si hay calor, mandíbula tensa, hambre, ruido o falta de aire, sin exigirte encontrar una palabra emocional perfecta.',
      go: 'cuerpo',
      goLabel: 'Abrir Cuerpo'
    },
    {
      avoid: '«Abraza y consuela a tu niña interior»',
      doTitle: 'Cuidado práctico del cuerpo',
      doDesc: 'Tratar tu cuerpo como mantención real: agua, comida simple, luz suave, descanso sin culpa y usar tu Caja de Cuidados.',
      go: 'apatia',
      goLabel: 'Ver Caja de Cuidados'
    },
    {
      avoid: '«Cultiva una voz dulce interior»',
      doTitle: 'Trato de mejor amigo directo',
      doDesc: 'Leer una frase honesta y justa: ¿qué instrucción práctica y respetuosa le darías a un amigo si estuviera pasando exactamente esto?',
      go: 'apatia',
      goLabel: 'Ver tarjetas directas'
    },
    {
      avoid: '«Imagina una figura que te defiende»',
      doTitle: 'Límites escritos y plan armado en calma',
      doDesc: 'Tener guiones listos para pausar discusiones, acuerdos de salida en juntas difíciles y códigos de ayuda sin tener que improvisar en crisis.',
      go: 'calma',
      goLabel: 'Ajustar mi plan'
    }
  ];

  const WEEKLY_CARE = [
    { id: 'w1', label: 'Hice al menos 2 chequeos rápidos del cuerpo esta semana (calor, tensión, hambre, cansancio).' },
    { id: 'w2', label: 'Bajé estímulos a tiempo (luz, ruido o gente) antes de llegar al límite.' },
    { id: 'w3', label: 'Usé una acción física segura (agua fría, movimiento breve o ducha) para bajar tensión.' },
    { id: 'w4', label: 'Comí algo simple y tomé agua en un día pesado, aunque no tuviera muchas ganas.' },
    { id: 'w5', label: 'Respeté mi medicación pautada sin doblarla ni suspenderla de golpe.' },
    { id: 'w6', label: 'Pedí un tipo de ayuda concreto (o usé un mensaje escrito) en vez de encerrarme.' },
    { id: 'w7', label: 'Dejé en pausa de 24 horas una compra o decisión impulsiva.' },
    { id: 'w8', label: 'Me traté como mantención mecánica en un día duro, sin insultarme.' }
  ];

  const THERAPY_RIGHTS = [
    {
      title: '1. Entorno cómodo y permiso para escribir',
      desc: 'Puedes pedir bajar la luz, evitar ruidos molestos, hacer pausas breves, moverte o llevar cosas anotadas si hablar de corrido te satura.'
    },
    {
      title: '2. No confundir silencio o cansancio con «falta de ganas»',
      desc: 'Quedarte en blanco, responder corto o llegar agotada después de una semana dura es sobrecarga del sistema nervioso, no resistencia ni desinterés.'
    },
    {
      title: '3. Aviso previo sobre el efecto rebote',
      desc: 'Un buen acompañamiento te avisa antes de hacer ejercicios de amabilidad o calma que sentir incomodidad o rechazo es frecuente (~50%) y normal.'
    },
    {
      title: '4. Medir avances en tu vida real, no solo en cuestionarios',
      desc: 'Los formularios estándar no siempre reflejan lo que vives. Importan los cambios prácticos: dormir mejor, menos crisis extremas, más calma diaria.'
    },
    {
      title: '5. Cero obligación de fingir normalidad',
      desc: 'No tienes que forzar contacto visual, reprimir gestos que te calman ni actuar «como se espera» para ser tomada en serio.'
    }
  ];

  const EMDR_CHECKLIST = [
    'Usar mis propias palabras exactas para lo que siento o pienso (sin cambiarlas por palabras técnicas).',
    'Usar toques alternos en hombros/manos o sonidos suaves si seguir los dedos con la vista me cansa o marea.',
    'Armar mi «lugar seguro» con un objeto real, textura, música o foto concreta en vez de solo imaginarlo.',
    'Cambiar las escalas del 0 al 10 por palabras simples («poco / medio / fuerte / al límite») o gestos con las manos.',
    'Tener un inicio y un cierre predecibles en cada sesión, sabiendo que puedo levantar la mano para pausar cuando lo necesite.'
  ];

  const SOURCES = [
    'Kinnaird, Stewart & Tchanturia (2019) — Dificultad para identificar emociones en adultos autistas (50% vs. 5%).',
    'Quinton et al. (2024) y estudio AgeWellAutism — Estrés postraumático, traumas por rechazo/invalidación y mayor impacto en mujeres autistas.',
    'Moseley et al. (2022, 2024) — Hiperreactividad empática, regulación por dolor físico y autolesiones en adultos autistas.',
    'Mazza et al. (2026) — Metaanálisis en 3.368 adultos: hablar ayuda a describir sentimientos, pero casi no cambia la dificultad inicial para identificarlos.',
    'Huntjens et al. (2024) y Bemmouna et al. (2025) — Ensayos controlados de entrenamiento práctico de habilidades para crisis, movimiento breve en vida diaria y necesidad de refuerzos.',
    'Quadt et al. (2021) — Entrenamiento de lectura de señales del cuerpo para ansiedad en 121 adultos autistas.',
    'Lobregt-van Buuren et al. (2019), Fisher et al. (2022) y Te Hennepe et al. (2026) — Seguridad, eficacia y 27 adaptaciones de consenso en EMDR y trauma.',
    'Russell et al. (2026) — Activación conductual adaptada para depresión en 266 adultos autistas.',
    'Markowitz et al. (2015) y Mair et al. (2024) — Psicoterapia interpersonal en trauma con depresión y duelo neurodivergente.',
    'Cai et al. (2024) y Vuijk et al. (2022, 2023) — Autocompasión concreta, efecto rebote (~50%) y trabajo estructurado con heridas antiguas.'
  ];

  const eduState = {
    tab: 'por-que',
    waveStep: 1,
    tier: 'all',
    query: '',
    activeMethodId: 'crisis',
    helpContactIdx: 0
  };

  function getGuideShareText() {
    return [
      'Te comparto esta guía cortita de cómo ayudarme cuando estoy sobrecargada o al límite:',
      '',
      'Qué SÍ me ayuda:',
      ...CIRCLE_GUIDE_YES.map((item) => `• ${item}`),
      '',
      'Qué NO me ayuda (aunque sea con buena intención):',
      ...CIRCLE_GUIDE_NO.map((item) => `• ${item}`)
    ].join('\n');
  }

  function renderPorQue(ctx) {
    const activeWave = WAVE_STEPS.find((w) => w.step === eduState.waveStep) || WAVE_STEPS[0];

    return `
      <div class="stack">
        <div class="card card-pink">
          <h2 class="section-title">Primero: 4 ideas que quitan culpa</h2>
          <p class="small-note">Entender cómo funciona tu sistema nervioso en calma ayuda a dejar de tratarte mal cuando sube una crisis.</p>
          <div class="edu-myth-grid">
            ${MYTHS.map((m) => `
              <div class="edu-myth-card">
                <div class="edu-myth-bad">${ctx.escapeHtml(m.myth)}</div>
                <div class="edu-myth-good">${ctx.escapeHtml(m.truth)}</div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card">
          <h2 class="section-title">No te pasa «porque sí»: datos reales</h2>
          <p class="small-note">Comparación aproximada entre adultos autistas (rosa) y población general (gris suave):</p>
          <div class="edu-bars">
            ${PROPORTIONS.map((p) => `
              <div class="edu-bar-item">
                <div class="row-between">
                  <strong class="edu-bar-label">${ctx.escapeHtml(p.label)}</strong>
                  <span class="edu-bar-num">${p.autisticPct}%</span>
                </div>
                <div class="edu-track">
                  <div class="edu-fill edu-fill-pink" style="width: ${p.autisticPct}%;"></div>
                </div>
                ${p.generalPct !== null ? `
                  <div class="edu-track edu-track-thin">
                    <div class="edu-fill edu-fill-muted" style="width: ${p.generalPct}%;"></div>
                  </div>
                ` : ''}
                <p class="small-note">${ctx.escapeHtml(p.summary)}</p>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card card-sage">
          <h2 class="section-title">Por qué solo conversar a veces no alcanza</h2>
          <p class="small-note">Un análisis de más de 3.300 adultos (2026) descubrió algo clave sobre las terapias que solo usan conversación:</p>
          <div class="edu-bars" style="margin-top: 10px;">
            <div class="edu-bar-item">
              <div class="row-between">
                <strong class="edu-bar-label">Explicar en palabras lo que ya notas</strong>
                <span class="edu-bar-num">Mejora clara</span>
              </div>
              <div class="edu-track">
                <div class="edu-fill edu-fill-sage" style="width: 68%;"></div>
              </div>
            </div>
            <div class="edu-bar-item">
              <div class="row-between">
                <strong class="edu-bar-label">Detectar desde cero qué emoción estás sintiendo</strong>
                <span class="edu-bar-num">Casi sin cambio</span>
              </div>
              <div class="edu-track">
                <div class="edu-fill edu-fill-muted" style="width: 12%;"></div>
              </div>
            </div>
          </div>
          <p class="small-note" style="margin-top: 10px;">
            <strong>Por eso Refugio Petivale parte por el cuerpo y acciones simples</strong> en vez de pedirte discursos largos sobre lo que sientes.
          </p>
        </div>

        <div class="card">
          <h2 class="section-title">Cómo sube la ola (toca cada paso)</h2>
          <p class="small-note">Ver el recorrido en 5 pasos muestra exactamente dónde puedes cortar el ciclo antes de tocar fondo:</p>
          <div class="edu-wave-row" role="tablist" aria-label="Pasos de la ola emocional">
            ${WAVE_STEPS.map((w) => `
              <button class="edu-wave-btn ${w.step === activeWave.step ? 'active' : ''}" data-edu-wave="${w.step}" type="button">
                <strong>${w.step}</strong>
                <span>${ctx.escapeHtml(w.title)}</span>
              </button>
            `).join('')}
          </div>
          <div class="edu-wave-detail">
            <div class="edu-wave-sub">Paso ${activeWave.step}: ${ctx.escapeHtml(activeWave.short)}</div>
            <p style="font-size: 0.9rem; margin-top: 4px;">${ctx.escapeHtml(activeWave.detail)}</p>
            <div class="btn-row">
              <button class="btn btn-primary" data-go="${activeWave.targetView}" type="button">${ctx.escapeHtml(activeWave.actionLabel)}</button>
            </div>
          </div>
        </div>

        <div class="card card-urgent">
          <h2 class="section-title">Por qué la rabia explota «de 0 a 100» (y cómo bajarla)</h2>
          <ul class="list-clean">
            <li><strong>Olla a presión silenciosa:</strong> cuando cuesta notar las señales tempranas (niveles 1 y 2) y además aguantas o disimulas para no incomodar, la tensión se acumula escondida hasta saltar directo al nivel 5.</li>
            <li><strong>Modo defensa ante injusticia o rechazo:</strong> sentirte ignorada, excluida o pasada a llevar dispara adrenalina pura. Y cuando cuesta distinguir emociones, la pena, el miedo o el cansancio salen todos por el canal de la rabia.</li>
            <li><strong>Cuidado con girarla hacia adentro:</strong> si después de explotar te machacas («todo lo arruino»), esa misma rabia suele volverse contra tu propio cuerpo en forma de daño físico.</li>
            <li><strong>Regla biológica de los 20 minutos:</strong> una descarga fuerte de adrenalina tarda entre 15 y 20 minutos en bajar. Responder, mandar audios o decidir antes de eso sale desde la alarma, no desde ti.</li>
            <li><strong>Primero descarga física segura, después límite escrito:</strong> agua helada, empujar una pared 30 seg, retorcer una toalla o caminar rápido 2 min descargan el cuerpo sin romper cosas ni lastimarte. La rabia te avisa que un límite importa, pero el límite se comunica mejor por escrito cuando ya bajó la ola.</li>
          </ul>
          <div class="btn-row">
            <button class="btn btn-urgent" data-go="conflicto" type="button">Ir al freno físico de rabia</button>
          </div>
        </div>

        <div class="card card-plum">
          <h2 class="section-title">Duelo a tu manera y agotamiento profundo</h2>
          <p style="font-size: 0.9rem;">
            El duelo no siempre se ve como llorar en un ritual social. En mentes neurodivergentes suele aparecer como <strong>pesadez física, cansancio extremo, irritabilidad, desorden de rutinas o tristeza que llega semanas después</strong> (y a veces mezclado con alivio ante ciertos cierres).
          </p>
          <p class="small-note" style="margin-top: 8px;">
            Fingir normalidad sobre una pérdida lleva al agotamiento profundo de meses. Alternar un <strong>rato acotado</strong> para recordar con una <strong>acción física concreta</strong> que sostenga el día protege tu energía.
          </p>
          <div class="btn-row">
            <button class="btn" data-go="duelo" type="button">Abrir herramientas de duelo</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderPedirAyuda(ctx) {
    const contacts = ctx.store.contacts || [];
    const safeIdx = Math.min(eduState.helpContactIdx, Math.max(contacts.length - 1, 0));
    const selected = contacts[safeIdx] || { label: '', phone: '' };
    const guideText = getGuideShareText();

    return `
      <div class="stack">
        <div class="card card-pink">
          <h2 class="section-title">Por qué aislarte agota más (y por qué pedir concreto ayuda al otro)</h2>
          <p style="font-size: 0.9rem;">
            A veces te encierras porque sientes que «molestas», porque explicar cómo te sientes te deja sin batería o porque temes recibir sermones, preguntas largas o llamadas.
          </p>
          <p class="small-note" style="margin-top: 8px;">
            <strong>La clave práctica:</strong> a tu mamá, tu pareja o tus amigos les cuesta adivinar qué necesitas. Cuando pides <strong>una acción cerrada y concreta</strong> («mándame memes, sin consejos» o «siéntate conmigo en silencio»), les sacas el peso de adivinar y evitas que te saturen.
          </p>
        </div>

        <div class="card">
          <h2 class="section-title">Menú de 6 tipos de ayuda concreta</h2>
          <p class="small-note">Elige a quién escribirle (o déjalo abierto para escoger en WhatsApp) y manda el mensaje listo en 1 toque:</p>
          <div class="field">
            <label for="edu-help-contact">Enviar por WhatsApp a:</label>
            <select id="edu-help-contact" class="select">
              ${contacts.map((c, i) => `<option value="${i}" ${safeIdx === i ? 'selected' : ''}>${ctx.escapeHtml(c.label)}${c.phone ? '' : ' (elegir en WhatsApp)'}</option>`).join('')}
            </select>
          </div>

          <div class="stack" style="gap: 10px; margin-top: 12px;">
            ${HELP_MENU.map((item) => `
              <div class="edu-help-card">
                <strong style="font-size: 0.94rem;">${ctx.escapeHtml(item.title)}</strong>
                <div class="small-note" style="margin-top: 2px;">${ctx.escapeHtml(item.when)}</div>
                <div class="preview-box" style="margin-top: 8px;">${ctx.escapeHtml(item.text)}</div>
                <div class="btn-row" style="margin-top: 8px;">
                  <button class="btn" data-edu-copy-help="${item.id}" type="button">Copiar</button>
                  <a class="btn btn-primary" href="${ctx.buildWhatsAppUrl(selected.phone, item.text)}" target="_blank" rel="noopener">Enviar por WhatsApp</a>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card card-sage">
          <h2 class="section-title">Guía para compartir con tu círculo en calma</h2>
          <p class="small-note">Puedes mandársela a tu mamá, tu pareja o un amigo en un día tranquilo para que sepan cómo apoyarte cuando estés al límite:</p>
          <div class="two-col">
            <div class="edu-col-box edu-col-yes">
              <strong>Qué SÍ me ayuda</strong>
              <ul class="list-clean">
                ${CIRCLE_GUIDE_YES.map((t) => `<li>${ctx.escapeHtml(t)}</li>`).join('')}
              </ul>
            </div>
            <div class="edu-col-box edu-col-no">
              <strong>Qué NO me ayuda (aunque sea con buena intención)</strong>
              <ul class="list-clean">
                ${CIRCLE_GUIDE_NO.map((t) => `<li>${ctx.escapeHtml(t)}</li>`).join('')}
              </ul>
            </div>
          </div>
          <div class="btn-row">
            <button id="btn-edu-copy-guide" class="btn btn-primary" type="button">Copiar guía para mandar en calma</button>
            <a class="btn" href="${ctx.buildWhatsAppUrl(selected.phone, guideText)}" target="_blank" rel="noopener">Mandar por WhatsApp</a>
          </div>
        </div>

        <div class="card card-plum">
          <h2 class="section-title">Espacio completo para familiares y amigos</h2>
          <p class="small-note">Hay una página aparte con guía paso a paso para tu mamá, tu pareja o amigos: cómo contener cada tipo de crisis, cómo entender lo que pasa y cómo poner límites sanos sin romper el vínculo.</p>
          <div class="btn-row">
            <a class="btn btn-primary" href="./cercanos.html">Abrir guía para cercanos</a>
            <button id="btn-edu-copy-cercanos-url" class="btn" type="button">Copiar enlace</button>
            <a id="link-edu-wa-cercanos" class="btn" href="${ctx.buildWhatsAppUrl(selected.phone, 'Te comparto esta guía práctica para familiares y amigos (cómo acompañar en crisis, entender qué pasa y poner límites sanos): ' + new URL('./cercanos.html', window.location.href).href)}" target="_blank" rel="noopener">Enviar enlace por WhatsApp</a>
          </div>
        </div>
      </div>
    `;
  }

  function renderCiencia(ctx) {
    const q = eduState.query.trim().toLowerCase();
    const filtered = METHODS.filter((m) => {
      const matchTier = eduState.tier === 'all' || m.tier === eduState.tier;
      const hay = `${m.title} ${m.what} ${m.evidence} ${m.adapt}`.toLowerCase();
      const matchQuery = !q || hay.includes(q);
      return matchTier && matchQuery;
    });

    const activeBar = METHODS.find((m) => m.id === eduState.activeMethodId) || METHODS[0];

    return `
      <div class="stack">
        <div class="card">
          <h2 class="section-title">Qué tiene más respaldo científico (toca una barra)</h2>
          <p class="small-note">Resumen visual de qué métodos muestran mejor resultado cuando hay pensamiento concreto, trauma o dificultad para nombrar emociones:</p>
          <div class="edu-bars" style="margin-top: 10px;">
            ${METHODS.map((m) => `
              <button class="edu-bar-btn ${m.id === activeBar.id ? 'active' : ''}" data-edu-bar="${m.id}" type="button">
                <div class="row-between">
                  <strong class="edu-bar-label">${ctx.escapeHtml(m.title)}</strong>
                  <span class="edu-badge edu-badge-${m.tier}">${ctx.escapeHtml(m.tierLabel)}</span>
                </div>
                <div class="edu-track" style="margin-top: 6px;">
                  <div class="edu-fill edu-fill-${m.tier === 'autismo' ? 'pink' : m.tier === 'estudio' ? 'plum' : 'sage'}" style="width: ${m.barPct}%;"></div>
                </div>
              </button>
            `).join('')}
          </div>
          <div class="edu-wave-detail" style="margin-top: 10px;">
            <strong style="color: var(--pink-deep);">${ctx.escapeHtml(activeBar.title)}:</strong> ${ctx.escapeHtml(activeBar.barNote)}
          </div>
        </div>

        <div class="card">
          <h2 class="section-title">Explorar métodos en lenguaje simple</h2>
          <div class="chip-grid">
            <button class="chip ${eduState.tier === 'all' ? 'selected' : ''}" data-edu-tier="all" type="button">Todos</button>
            <button class="chip ${eduState.tier === 'autismo' ? 'selected' : ''}" data-edu-tier="autismo" type="button">Probado en adultos autistas</button>
            <button class="chip ${eduState.tier === 'estudio' ? 'selected' : ''}" data-edu-tier="estudio" type="button">En estudio en autismo</button>
            <button class="chip ${eduState.tier === 'trauma' ? 'selected' : ''}" data-edu-tier="trauma" type="button">Probado en trauma (adaptable)</button>
          </div>
          <div class="field">
            <label for="edu-search">Buscar por palabra (ej: cuerpo, EMDR, duelo, límites):</label>
            <input id="edu-search" class="input" type="text" placeholder="Escribe una palabra..." value="${ctx.escapeHtml(eduState.query)}">
          </div>

          <div class="stack" style="gap: 10px; margin-top: 12px;">
            ${filtered.length ? filtered.map((m) => `
              <div class="edu-method-card">
                <div class="row-between" style="flex-wrap: wrap; gap: 6px;">
                  <strong style="font-size: 0.96rem;">${ctx.escapeHtml(m.title)}</strong>
                  <span class="edu-badge edu-badge-${m.tier}">${ctx.escapeHtml(m.tierLabel)}</span>
                </div>
                <p style="font-size: 0.88rem; margin-top: 6px;"><strong>Qué hace:</strong> ${ctx.escapeHtml(m.what)}</p>
                <p class="small-note" style="margin-top: 5px;"><strong>Qué encontró la ciencia:</strong> ${ctx.escapeHtml(m.evidence)}</p>
                <p class="small-note" style="margin-top: 5px;"><strong>Cómo se adapta a tu mente:</strong> ${ctx.escapeHtml(m.adapt)}</p>
              </div>
            `).join('') : '<p class="small-note">No hay métodos que coincidan con esa búsqueda. Prueba con otra palabra o toca «Todos».</p>'}
          </div>
        </div>

        <details class="fold-card">
          <summary>Ver fuentes científicas principales (2015–2026)</summary>
          <div class="fold-body">
            <p class="small-note">Listado de referencia por si alguna vez quieres revisarlo o compartirlo con tu psicóloga o psiquiatra:</p>
            <ul class="list-clean">
              ${SOURCES.map((s) => `<li>${ctx.escapeHtml(s)}</li>`).join('')}
            </ul>
          </div>
        </details>
      </div>
    `;
  }

  function renderCuidarte(ctx) {
    const doneIds = Array.isArray(ctx.store.weeklyCareDone) ? ctx.store.weeklyCareDone : [];
    const doneCount = WEEKLY_CARE.filter((w) => doneIds.includes(w.id)).length;
    const pct = Math.round((doneCount / WEEKLY_CARE.length) * 100);

    return `
      <div class="stack">
        <div class="card">
          <h2 class="section-title">De frases abstractas a acciones reales</h2>
          <p class="small-note">Muchas frases típicas de autoayuda suenan vacías o saturan. Así se traducen en hechos concretos y verificables:</p>
          <div class="stack" style="gap: 10px; margin-top: 12px;">
            ${TRANSLATIONS.map((t) => `
              <div class="edu-trans-card">
                <div class="edu-trans-avoid">Evitar: ${ctx.escapeHtml(t.avoid)}</div>
                <div class="edu-trans-do">Hacer en concreto: ${ctx.escapeHtml(t.doTitle)}</div>
                <p class="small-note" style="margin-top: 4px;">${ctx.escapeHtml(t.doDesc)}</p>
                <div class="btn-row" style="margin-top: 8px;">
                  <button class="btn" data-go="${t.go}" type="button">${ctx.escapeHtml(t.goLabel)}</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card card-urgent">
          <h2 class="section-title">Aviso importante: el «efecto rebote» al cuidarte</h2>
          <p style="font-size: 0.9rem;">
            En un estudio con adultos autistas, cerca de <strong>1 de cada 2</strong> sintió incomodidad, vergüenza, rabia o ganas de decir «qué lata» justo al intentar tratarse bien o recibir afecto.
          </p>
          <p class="small-note" style="margin-top: 6px;">
            No significa que estés rota ni que no merezcas cuidado: pasa porque tu cuerpo asocia bajar la guardia con momentos pasados donde no fue seguro. Si pasa, no te exijas sentir dulzura; haz el cuidado como <strong>mantención mecánica</strong>.
          </p>
        </div>

        <div class="card card-sage">
          <div class="row-between">
            <h2 class="section-title">Progreso semanal de cuidados concretos</h2>
            <strong style="color: var(--sage);">${doneCount}/${WEEKLY_CARE.length}</strong>
          </div>
          <p class="small-note">Solo se guarda en tu teléfono. No busca perfección: sumar 1 o 2 ya protege tu energía.</p>
          <div class="progress-track" style="margin-top: 10px;">
            <div class="progress-fill" style="width: ${pct}%; background: var(--sage);"></div>
          </div>
          <div class="check-list">
            ${WEEKLY_CARE.map((item) => {
              const checked = doneIds.includes(item.id);
              return `
                <label class="check-item ${checked ? 'checked' : ''}">
                  <input type="checkbox" data-edu-week="${item.id}" ${checked ? 'checked' : ''}>
                  <span style="font-size: 0.88rem;">${ctx.escapeHtml(item.label)}</span>
                </label>
              `;
            }).join('')}
          </div>
          <div class="btn-row">
            <button id="btn-edu-reset-week" class="btn" type="button">Reiniciar semana</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderTerapia(ctx) {
    return `
      <div class="stack">
        <div class="card card-pink">
          <h2 class="section-title">5 derechos en un acompañamiento respetuoso</h2>
          <p class="small-note">Un buen espacio terapéutico se adapta a cómo funciona tu mente (no al revés):</p>
          <div class="stack" style="gap: 9px; margin-top: 12px;">
            ${THERAPY_RIGHTS.map((r) => `
              <div class="item-row">
                <strong style="font-size: 0.92rem;">${ctx.escapeHtml(r.title)}</strong>
                <p class="small-note" style="margin-top: 3px;">${ctx.escapeHtml(r.desc)}</p>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card card-plum">
          <h2 class="section-title">Adaptaciones que puedes pedir en sesión de EMDR</h2>
          <p class="small-note">Basadas en el consenso de más de 100 terapeutas especializados en trauma y autismo adulto:</p>
          <ul class="list-clean">
            ${EMDR_CHECKLIST.map((item) => `<li>${ctx.escapeHtml(item)}</li>`).join('')}
          </ul>
          <div class="btn-row">
            <button id="btn-edu-copy-emdr" class="btn btn-primary" type="button">Copiar lista para llevar a sesión</button>
          </div>
        </div>

        <div class="card">
          <h2 class="section-title">Honestidad científica (3 cosas claras)</h2>
          <ul class="list-clean">
            <li><strong>La investigación en autismo adulto es reciente y sigue creciendo:</strong> por eso combinamos lo que ya está bien probado con lo que a ti te sirve en la práctica.</li>
            <li><strong>Mantener las herramientas importa:</strong> igual que hacer ejercicio, los avances se sostienen mejor con pequeños recordatorios en calma y sesiones de refuerzo.</li>
            <li><strong>Si un método clásico no te sirvió antes, no fallaste tú:</strong> muchas terapias tradicionales fueron pensadas sin considerar el pensamiento concreto ni la sobrecarga sensorial.</li>
          </ul>
        </div>
      </div>
    `;
  }

  function render(ctx) {
    const subtabs = [
      { id: 'por-que', label: 'Por qué pasa' },
      { id: 'ayuda', label: 'Pedir ayuda' },
      { id: 'ciencia', label: 'Qué funciona' },
      { id: 'cuidarte', label: 'Cuidarte hoy' },
      { id: 'terapia', label: 'En terapia' }
    ];

    let body = '';
    if (eduState.tab === 'por-que') body = renderPorQue(ctx);
    else if (eduState.tab === 'ayuda') body = renderPedirAyuda(ctx);
    else if (eduState.tab === 'ciencia') body = renderCiencia(ctx);
    else if (eduState.tab === 'cuidarte') body = renderCuidarte(ctx);
    else body = renderTerapia(ctx);

    return `
      <div class="stack">
        <div class="view-header">
          <h1 class="view-title">Entender lo que pasa</h1>
          <p class="view-sub">Guía en lenguaje simple para leer en calma: por qué tu cuerpo reacciona así, cómo pedir ayuda concreta y qué respalda la ciencia.</p>
        </div>

        <div class="edu-subtabs" role="tablist" aria-label="Secciones de Entender">
          ${subtabs.map((t) => `
            <button class="edu-subtab ${eduState.tab === t.id ? 'active' : ''}" data-edu-tab="${t.id}" type="button" role="tab" aria-selected="${eduState.tab === t.id ? 'true' : 'false'}">
              ${ctx.escapeHtml(t.label)}
            </button>
          `).join('')}
        </div>

        ${body}
      </div>
    `;
  }

  function bind(ctx) {
    document.querySelectorAll('[data-edu-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        eduState.tab = btn.dataset.eduTab;
        ctx.render();
      });
    });

    document.querySelectorAll('[data-edu-wave]').forEach((btn) => {
      btn.addEventListener('click', () => {
        eduState.waveStep = Number(btn.dataset.eduWave);
        ctx.render();
      });
    });

    const helpSelect = document.getElementById('edu-help-contact');
    if (helpSelect) {
      helpSelect.addEventListener('change', () => {
        eduState.helpContactIdx = Number(helpSelect.value) || 0;
        ctx.render();
      });
    }

    document.querySelectorAll('[data-edu-copy-help]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = HELP_MENU.find((h) => h.id === btn.dataset.eduCopyHelp);
        if (found) ctx.copyText(found.text);
      });
    });

    const copyGuideBtn = document.getElementById('btn-edu-copy-guide');
    if (copyGuideBtn) {
      copyGuideBtn.addEventListener('click', () => ctx.copyText(getGuideShareText()));
    }

    const copyCercanosUrlBtn = document.getElementById('btn-edu-copy-cercanos-url');
    if (copyCercanosUrlBtn) {
      copyCercanosUrlBtn.addEventListener('click', () => {
        ctx.copyText(new URL('./cercanos.html', window.location.href).href);
      });
    }

    document.querySelectorAll('[data-edu-bar]').forEach((btn) => {
      btn.addEventListener('click', () => {
        eduState.activeMethodId = btn.dataset.eduBar;
        ctx.render();
      });
    });

    document.querySelectorAll('[data-edu-tier]').forEach((btn) => {
      btn.addEventListener('click', () => {
        eduState.tier = btn.dataset.eduTier;
        ctx.render();
      });
    });

    const searchInput = document.getElementById('edu-search');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        eduState.query = searchInput.value;
        const caret = searchInput.selectionStart;
        ctx.render();
        const nextInput = document.getElementById('edu-search');
        if (nextInput) {
          nextInput.focus();
          if (typeof caret === 'number') nextInput.setSelectionRange(caret, caret);
        }
      });
    }

    document.querySelectorAll('[data-edu-week]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const id = cb.dataset.eduWeek;
        if (!Array.isArray(ctx.store.weeklyCareDone)) ctx.store.weeklyCareDone = [];
        if (cb.checked && !ctx.store.weeklyCareDone.includes(id)) {
          ctx.store.weeklyCareDone.push(id);
        } else if (!cb.checked) {
          ctx.store.weeklyCareDone = ctx.store.weeklyCareDone.filter((x) => x !== id);
        }
        ctx.saveStore();
        ctx.render();
      });
    });

    const resetWeekBtn = document.getElementById('btn-edu-reset-week');
    if (resetWeekBtn) {
      resetWeekBtn.addEventListener('click', () => {
        ctx.store.weeklyCareDone = [];
        ctx.saveStore();
        ctx.render();
        ctx.showToast('Semana reiniciada.');
      });
    }

    const copyEmdrBtn = document.getElementById('btn-edu-copy-emdr');
    if (copyEmdrBtn) {
      copyEmdrBtn.addEventListener('click', () => {
        const txt = `Adaptaciones que me ayudan en sesión de EMDR:\n\n${EMDR_CHECKLIST.map((x) => `• ${x}`).join('\n')}`;
        ctx.copyText(txt);
      });
    }
  }

  window.REFUGIO_EDU = { render, bind };
})();
