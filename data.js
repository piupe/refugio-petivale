window.REFUGIO_DEFAULTS = {
  appName: 'Refugio Petivale',
  contacts: [
    { id: 'c1', label: 'Persona de confianza 1', phone: '' },
    { id: 'c2', label: 'Persona de confianza 2', phone: '' },
    { id: 'c3', label: 'Persona de confianza 3', phone: '' }
  ],
  clinical: {
    psychologistName: 'Psicóloga',
    psychologistPhone: '',
    psychiatristName: 'Psiquiatra',
    psychiatristPhone: ''
  },
  codes: {
    orange: 'Código Naranja: estoy muy sobrecargada. Necesito distracción concreta (hablar de otra cosa, chisme o memes), cero consejos ni sermones.',
    red: 'Código Rojo: no estoy segura sola ahora. Necesito acompañamiento directo, sin preguntas largas ni retos.',
    griefShield: 'Hoy es un día pesado por un recuerdo difícil. Estoy haciendo lo que puedo, pero necesito silencio y sin llamadas. Te escribo cuando tenga más energía.',
    pauseScript: 'Necesito tiempo para pensar esto con claridad sin saturarme. Voy a hacer una pausa hasta [HORA] y ahí retomamos por escrito.'
  },
  careBox: [
    'Agua bien fría en la cara o en la nuca durante 20 a 30 segundos',
    'Sostener un hielo en la palma de la mano (sin quemarte) para cortar el impulso',
    'Ducha tibia con un champú que huela rico',
    'Abrazar o pasear 10 minutos a mi perra',
    'Ponerse audífonos con lista de música que dé energía',
    'Caramelo muy ácido o sabor fuerte a menta',
    'Ordenar una sola superficie por 5 minutos (sin limpiar toda la casa)',
    'Comer algo simple aunque sean 3 bocados y tomar un vaso de agua'
  ],
  friendCards: [
    'No tienes que resolver tu vida hoy. Solo tienes que atravesar los próximos 15 minutos.',
    'Estar en bloqueo o en cama no es flojera ni fracaso: es tu cuerpo pidiendo freno.',
    'Si hoy no sabes nombrar qué sientes, no importa. Atiende el cuerpo primero: agua, luz suave, frío o silencio.',
    'No tomes decisiones definitivas (cerrar proyectos, terminar vínculos o gastar plata) cuando estás al límite. Pospón 24 horas.',
    'Si cuidarte o recibir cariño te da incomodidad o ganas de decir «bla bla», es un efecto rebote esperable, no un defecto tuyo.',
    'Hacer una sola acción pequeña hoy ya cuenta. No hace falta hacerlo perfecto ni todo de golpe.',
    'La alarma física que sientes ahora es intensa, pero pasajera. Baja desde el cuerpo, no peleando contigo misma.'
  ],
  microActions: [
    'Tomar medio vaso de agua ahora mismo',
    'Abrir una cortina o ventana 2 minutos',
    'Comer 3 bocados de algo que no requiera cocinar',
    'Tomar la medicación pautada del día (sin saltarla ni doblarla)',
    'Lavarse la cara con agua fría',
    'Ponerse ropa cómoda o ducharse 3 minutos',
    'Ordenar una sola esquina durante 5 minutos',
    'Acariciar o sacar a pasear a tu mascota 5 minutos'
  ],
  dailyBasics: [
    { id: 'agua', label: 'Tomé agua hoy' },
    { id: 'comida', label: 'Comí algo real hoy' },
    { id: 'remedio', label: 'Tomé mi medicación pautada del día' },
    { id: 'pausa', label: 'Hice una pausa de ruido, calor o pantallas' }
  ],
  bodySignals: [
    'Calor o bochorno',
    'Pecho apretado / falta aire',
    'Mandíbula o hombros tensos',
    'Estómago cerrado / náuseas',
    'Hambre acumulada o mucho café',
    'Corazón acelerado / cuerpo tenso',
    'Dolor de cabeza',
    'Cansancio extremo / cuerpo pesado',
    'Ruido o luz me duelen',
    'Cabeza en blanco / sin palabras',
    'Ganas de dormir para apagar todo',
    'Impulso de hacerme daño físico'
  ],
  fastBodyOptions: [
    {
      id: 'temp',
      title: 'Agua bien fría en cara o nuca (30 seg)',
      desc: 'Sumerge el rostro en agua fría o pon una compresa fría en pómulos y nuca de 15 a 30 segundos. Frena de inmediato la aceleración del corazón y del cuerpo.'
    },
    {
      id: 'exercise',
      title: 'Movimiento intenso breve (1 a 2 minutos)',
      desc: 'Sentadillas rápidas, flexiones contra la pared o subir escaleras sin parar 60 a 120 segundos. Descarga la tensión acumulada sin lastimarte.'
    },
    {
      id: 'muscle',
      title: 'Apretar y soltar músculos (2 minutos)',
      desc: 'Aprieta fuerte puños y hombros 5 segundos mientras tomas aire; suelta de golpe al botar el aire. Repite 5 veces.'
    },
    {
      id: 'sensory',
      title: 'Sensación física fuerte sin lastimarte',
      desc: 'Sostener un cubo de hielo en la palma, morder limón/menta/caramelo muy ácido, apretar una tela rugosa o escuchar música fuerte con audífonos.'
    }
  ],
  statesGuide: {
    panico: {
      title: 'Ataque de pánico',
      motor: 'Miedo repentino muy fuerte o sensación física de que algo terrible va a pasar ahora mismo.',
      signs: 'Corazón acelerado, falta de aire, sudoración, temblor (sube rápido y suele bajar antes de 1 hora).',
      doNow: 'Respiración en 2 tiempos con exhalación larga, apoyar firme los pies al suelo y recordar: «Es una alarma física incómoda, no peligrosa».',
      avoid: 'Respirar rápido por la boca o pelear mentalmente contra el síntoma.'
    },
    desborde: {
      title: 'Desborde por sobrecarga',
      motor: 'Acumulación de calor, ruido, exigencias, invalidación o cambios imprevistos que superan tu capacidad del momento.',
      signs: 'Llanto intenso, rabia, gritos, agitación física, ganas de romper algo, arrancar o hacerse daño para descargar.',
      doNow: 'Cortar estímulos de inmediato (silencio, luz baja, salir del lugar), cero preguntas y cero explicaciones por ahora.',
      avoid: 'Intentar «razonar», responder preguntas abiertas o forzarte a disimular.'
    },
    apagon: {
      title: 'Apagón o bloqueo',
      motor: 'Sobrecarga extrema donde el cuerpo entra en modo ahorro y se congela para protegerse.',
      signs: 'Silencio repentino, pérdida de palabras, parálisis en cama, mirada fija o responder «sí / ñe» en piloto automático.',
      doNow: 'Cero exigencia de hablar ni tomar decisiones. Usar mensajes ya escritos, reposo en silencio, agua y luz tenue.',
      avoid: 'Tratarte de floja o forzarte a conversar hasta que vuelva la energía.'
    }
  },
  bodyLogs: [],
  pendingIdeas: [],
  conflictLogs: [],
  triggerDates: [],
  afterLogs: [],
  dailyChecks: { date: '', done: [] }
};
