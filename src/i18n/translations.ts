import type { Inversion, StringSetId, TriadQuality } from '../types/music';

export type Language = 'es' | 'en';

const es = {
  'common.all': 'Todos',
  'common.allFeminine': 'Todas',
  'common.anyInversion': 'Cualquier inversión',
  'common.anyGroup': 'Cualquier grupo',
  'common.startTraining': 'Comenzar entrenamiento',
  'common.resetSelection': 'Restablecer selección',
  'common.backToTop': 'Volver al inicio',
  'common.clearNotes': 'Limpiar notas',
  'common.placedNotes': 'Notas colocadas',
  'common.checkAnswer': 'Comprobar respuesta',
  'common.checkTriad': 'Comprobar tríada',
  'common.showSolution': 'Ver solución',
  'common.finishExercise': 'Terminar ejercicio',
  'common.nextExercise': 'Siguiente ejercicio',
  'common.ready': 'Listo',
  'common.legend1': '1a',
  'common.legend3': '3a/4a',
  'common.legend5': '5a',
  'common.setRange': 'Set {range}',

  'quality.Mayor': 'Mayor',
  'quality.Menor': 'Menor',
  'quality.Sus4': 'Sus4',
  'quality.Sus2': 'Sus2',
  'quality.Cuartal': 'Cuartal',
  'quality.Disminuido': 'Disminuido',
  'quality.Aumentado': 'Aumentado',
  'quality.MayorB5': 'Mayor b5',
  'quality.all': 'Todas las especies',
  'quality.count': '{count} especies seleccionadas',
  'quality.countShort': '{count} especies',

  'root.count': '{count} notas',
  'equivalence.note': 'Este acorde también puede interpretarse como:\n{solutions}',

  'inversion.0': 'Estado fundamental',
  'inversion.1': 'Primera inversión',
  'inversion.2': 'Segunda inversión',
  'inversion.all': 'Todos',

  'stringset.6.label': '6.ª cuerda',
  'stringset.6.description': 'Cuerdas 6–5–4',
  'stringset.5.label': '5.ª cuerda',
  'stringset.5.description': 'Cuerdas 5–4–3',
  'stringset.4.label': '4.ª cuerda',
  'stringset.4.description': 'Cuerdas 4–3–2',
  'stringset.3.label': '3.ª cuerda',
  'stringset.3.description': 'Cuerdas 3–2–1',
  'stringset.meta': '{id}.ª cuerda ({range})',

  'nav.main': 'Navegación principal',
  'header.backHome': 'Volver a la página de configuración',
  'header.modeRecognition': 'MODO 01 | RECONOCIMIENTO',
  'header.modeConstruction': 'MODO 02 | CONSTRUCCIÓN',
  'header.modeRecognitionTitle': 'Modo 01 | Reconocimiento',
  'header.modeConstructionTitle': 'Modo 02 | Construcción',
  'header.exercise': 'EJERCICIO #{number}',
  'header.score': 'ACIERTOS: {score}',

  'language.aria': 'Seleccionar idioma',
  'language.es': 'Español',
  'language.en': 'English',

  'notation.button': 'Notación',
  'notation.american': 'Clave americana',
  'notation.latin': 'Latina',
  'rootSpelling.sharp': 'Tríadas sostenidas',
  'rootSpelling.flat': 'Tríadas bemoles',
  'rootSpelling.both': 'Ambas',

  'footer.createdBy': 'Creado por',
  'footer.inspiredBy': 'Inspirado por',

  'title.home': 'TRIAD LAB | Guitar Triad Trainer',
  'title.recognition': 'TRIAD LAB | Modo 01: Reconocimiento',
  'title.construction': 'TRIAD LAB | Modo 02: Construcción',

  'home.hero.title': 'Domina las tríadas.',
  'home.hero.subtitle':
    'Entrena el reconocimiento y la construcción de acordes en todo el diapasón.',
  'home.mode.heading': 'Modo de entrenamiento',
  'home.mode.activeRecognition': 'Activo: Modo 01',
  'home.mode.activeConstruction': 'Activo: Modo 02',
  'home.mode.recognitionTitle': 'MODO 01 | RECONOCIMIENTO',
  'mode.compactRecognition': 'MODO 1: Reconocimiento',
  'mode.compactConstruction': 'MODO 2: Construcción',
  'home.mode.recognitionDescription':
    'Identifica el acorde y su inversión a partir de un diagrama del diapasón.',
  'home.mode.constructionTitle': 'MODO 02 | CONSTRUCCIÓN',
  'home.mode.constructionDescription':
    'Construye el acorde a partir de su especie, inversión y grupo de cuerdas.',
  'home.launch.starting': 'Iniciando Modo 01 | Reconocimiento...',
  'home.launch.status': '{mode}: {roots} · {qualities}',
  'home.config.heading': 'Configuración del ejercicio',
  'home.config.quality': 'Especie',
  'home.config.qualityAria': 'Especie de acorde',
  'home.config.root': 'Nota Fundamental',
  'home.config.rootAria': 'Notas fundamentales cromáticas en teclado de piano',
  'home.config.rootSpelling': 'Alteración de tríadas',
  'home.config.rootSpellingAria': 'Alteración de tríadas',
  'home.config.allRoots': 'Todos (12 notas cromáticas)',
  'home.config.inversion': 'Inversión',
  'home.config.inversionsAria': 'Inversiones',
  'home.config.stringSet': 'Grupo de cuerdas',
  'home.config.stringSetsAria': 'Grupos de cuerdas',
  'home.config.notation': 'Sistema de notación',
  'config.summary.aria': 'Resumen de la configuración actual',
  'config.summary.inversions': '{count} inversiones',
  'config.summary.stringSets': '{count} grupos de cuerdas',
  'config.configure': 'Configurar',
  'config.hide': 'Ocultar configuración',

  'audio.settings.heading': 'Audio y afinación',
  'audio.settings.sound': 'Sonido de la app',
  'audio.settings.placeSound': 'Sonido al colocar notas',
  'audio.settings.microphone': 'Micrófono para Modo 2',
  'audio.settings.tuning': 'Afinación',
  'audio.settings.tuner': 'Afinar guitarra',
  'audio.tuner.heading': 'Afinador de guitarra',
  'audio.tuner.description': 'Selecciona una cuerda, tócala al aire y captura su afinación.',
  'audio.tuner.start': 'Activar micrófono',
  'audio.tuner.stop': 'Detener micrófono',
  'audio.tuner.waiting': 'Esperando nota…',
  'audio.tuner.capture': 'Capturar afinación',
  'audio.tuner.reset': 'Restablecer afinación',
  'audio.tuner.close': 'Cerrar',
  'audio.tuner.calibrated': 'Calibrada',
  'audio.tuner.notCalibrated': 'Sin calibrar',
  'audio.tuner.error': 'No se pudo acceder al micrófono.',
  'audio.tuner.selected': 'Cuerda seleccionada',
  'audio.tuner.captured': 'Afinación capturada',
  'audio.listenTriad': 'Escuchar tríada',
  'audio.listenBuilt': 'Escuchar lo construido',
  'audio.listenCorrect': 'Escuchar tríada correcta',
  'audio.stop': 'Detener sonido',

  'recognition.kicker': 'Identifica el acorde e inversión',
  'recognition.heading': '¿Qué tríada ves en el diapasón?',
  'recognition.description':
    'Observa la disposición de los dedos sobre el grupo de cuerdas activo y selecciona su fundamental, especie e inversión.',
  'recognition.context': 'Contexto del diagrama',
  'recognition.context.frets': 'Trastes: {frets}',
  'recognition.reveal.visible': 'Solución visible: {root} {quality} ({inversion})',
  'recognition.reveal.augmented': '3 soluciones posibles: {roots} como fundamental',
  'recognition.reveal.equivalent': '3 soluciones posibles: {solutions}',
  'recognition.reveal.hidden': 'Nombres de notas ocultos hasta comprobar',
  'recognition.answer': 'Tu respuesta',
  'recognition.step.root': '1. Fundamental',
  'recognition.rootAria': 'Fundamental',
  'recognition.step.quality': '2. Especie del acorde',
  'recognition.qualityAria': 'Especie del acorde',
  'recognition.step.inversion': '3. Inversión',
  'recognition.inversionAria': 'Inversión',
  'recognition.feedback.correct': '¡Correcto! {root} {quality} en {inversion}.',
  'recognition.feedback.correctAugmented':
    '¡Correcto! Ingresaste una de las 3 soluciones posibles: {solutions}.',
  'recognition.feedback.correctEquivalent':
    '¡Correcto! Ingresaste una de las 3 soluciones posibles: {solutions}.',
  'recognition.feedback.equivalences': 'Lecturas equivalentes: {solutions}.',
  'recognition.feedback.wrongInversion':
    'Acorde correcto, pero la inversión no es la correcta. Debería ser {inversion}.',
  'recognition.feedback.wrongChord':
    'Respuesta correcta: {root} {quality} ({inversion}).',
  'recognition.feedback.solution': 'Solución: {root} {quality} · {inversion}.',
  'recognition.feedback.solutionAugmented': '3 soluciones posibles: {solutions}.',
  'recognition.feedback.solutionEquivalent': '3 soluciones posibles: {solutions}.',
  'recognition.fretboardAria': 'Diagrama de tríada para reconocer en el diapasón',

  'construction.kicker': 'Construye en el diapasón',
  'construction.description':
    'Coloca las 3 notas de la tríada sobre el grupo de cuerdas activo.',
  'construction.param.quality': 'Especie',
  'construction.param.inversion': 'Inversión',
  'construction.param.strings': 'Cuerdas',
  'construction.board.heading': 'Diapasón interactivo',
  'construction.board.placed': 'Notas colocadas',
  'construction.board.prevAria': 'Desplazar el diapasón a trastes más graves',
  'construction.board.nextAria': 'Desplazar el diapasón a trastes más agudos',
  'construction.placedEntry': '{string}.ª: traste {fret} ({note})',
  'construction.feedback.incomplete':
    'Coloca una nota en cada una de las 3 cuerdas activas antes de comprobar.',
  'construction.feedback.correct': '¡Correcto! {root} {quality} ({inversion}).',
  'construction.feedback.wrongInversion':
    'Notas correctas, pero la inversión no es la solicitada ({cipher}).',
  'construction.feedback.wrongPosition':
    'Posición incorrecta para {root} {quality} ({cipher}).',
  'construction.feedback.expected': 'Esperado: {notes}',
  'construction.feedback.solution': 'Solución mostrada · Trastes {frets}',
  'construction.equivalences': 'También puede verse como: {solutions}.',
  'construction.fretboardAria':
    'Diapasón interactivo de 12 trastes para construir tríadas, trastes {start} a {end}',

  'session.title': 'Resultado de la sesión',
  'session.exercises': 'Ejercicios',
  'session.score': 'Aciertos',
  'session.accuracy': 'Precisión',
  'session.empty': 'Aún no comprobaste ningún ejercicio en esta sesión.',
  'session.continue': 'Seguir practicando',
  'session.back': 'Volver al menú',
} as const;

export type TranslationKey = keyof typeof es;
export type TranslationParams = Record<string, string | number>;

const en: Record<TranslationKey, string> = {
  'common.all': 'All',
  'common.allFeminine': 'All',
  'common.anyInversion': 'Any inversion',
  'common.anyGroup': 'Any string set',
  'common.startTraining': 'Start training',
  'common.resetSelection': 'Reset selection',
  'common.backToTop': 'Back to top',
  'common.clearNotes': 'Clear notes',
  'common.placedNotes': 'Placed notes',
  'common.checkAnswer': 'Check answer',
  'common.checkTriad': 'Check triad',
  'common.showSolution': 'Show solution',
  'common.finishExercise': 'End exercise',
  'common.nextExercise': 'Next exercise',
  'common.ready': 'Ready',
  'common.legend1': '1st',
  'common.legend3': '3rd/4th',
  'common.legend5': '5th',
  'common.setRange': 'Set {range}',

  'quality.Mayor': 'Major',
  'quality.Menor': 'Minor',
  'quality.Sus4': 'Sus4',
  'quality.Sus2': 'Sus2',
  'quality.Cuartal': 'Quartal',
  'quality.Disminuido': 'Diminished',
  'quality.Aumentado': 'Augmented',
  'quality.MayorB5': 'Major b5',
  'quality.all': 'All qualities',
  'quality.count': '{count} qualities selected',
  'quality.countShort': '{count} qualities',

  'root.count': '{count} notes',
  'equivalence.note': 'This chord can also be interpreted as:\n{solutions}',

  'inversion.0': 'Root position',
  'inversion.1': 'First inversion',
  'inversion.2': 'Second inversion',
  'inversion.all': 'All',

  'stringset.6.label': '6th string',
  'stringset.6.description': 'Strings 6–5–4',
  'stringset.5.label': '5th string',
  'stringset.5.description': 'Strings 5–4–3',
  'stringset.4.label': '4th string',
  'stringset.4.description': 'Strings 4–3–2',
  'stringset.3.label': '3rd string',
  'stringset.3.description': 'Strings 3–2–1',
  'stringset.meta': 'String {id} ({range})',

  'nav.main': 'Main navigation',
  'header.backHome': 'Back to the settings page',
  'header.modeRecognition': 'MODE 01 | RECOGNITION',
  'header.modeConstruction': 'MODE 02 | CONSTRUCTION',
  'header.modeRecognitionTitle': 'Mode 01 | Recognition',
  'header.modeConstructionTitle': 'Mode 02 | Construction',
  'header.exercise': 'EXERCISE #{number}',
  'header.score': 'CORRECT: {score}',

  'language.aria': 'Select language',
  'language.es': 'Español',
  'language.en': 'English',

  'notation.button': 'Notation',
  'notation.american': 'Letter notation',
  'notation.latin': 'Latin notation',
  'rootSpelling.sharp': 'Sharp triads',
  'rootSpelling.flat': 'Flat triads',
  'rootSpelling.both': 'Both',

  'footer.createdBy': 'Created by',
  'footer.inspiredBy': 'Inspired by',

  'title.home': 'TRIAD LAB | Guitar Triad Trainer',
  'title.recognition': 'TRIAD LAB | Mode 01: Recognition',
  'title.construction': 'TRIAD LAB | Mode 02: Construction',

  'home.hero.title': 'Master your triads.',
  'home.hero.subtitle':
    'Train chord recognition and construction across the entire fretboard.',
  'home.mode.heading': 'Training mode',
  'home.mode.activeRecognition': 'Active: Mode 01',
  'home.mode.activeConstruction': 'Active: Mode 02',
  'home.mode.recognitionTitle': 'MODE 01 | RECOGNITION',
  'mode.compactRecognition': 'MODE 1: Recognition',
  'mode.compactConstruction': 'MODE 2: Construction',
  'home.mode.recognitionDescription':
    'Identify the chord and its inversion from a fretboard diagram.',
  'home.mode.constructionTitle': 'MODE 02 | CONSTRUCTION',
  'home.mode.constructionDescription':
    'Build the chord from its quality, inversion and string set.',
  'home.launch.starting': 'Starting Mode 01 | Recognition...',
  'home.launch.status': '{mode}: {roots} · {qualities}',
  'home.config.heading': 'Exercise settings',
  'home.config.quality': 'Quality',
  'home.config.qualityAria': 'Chord quality',
  'home.config.root': 'Root Note',
  'home.config.rootAria': 'Chromatic root notes on a piano keyboard',
  'home.config.rootSpelling': 'Triad accidentals',
  'home.config.rootSpellingAria': 'Triad accidentals',
  'home.config.allRoots': 'All (12 chromatic notes)',
  'home.config.inversion': 'Inversion',
  'home.config.inversionsAria': 'Inversions',
  'home.config.stringSet': 'String set',
  'home.config.stringSetsAria': 'String sets',
  'home.config.notation': 'Notation system',
  'config.summary.aria': 'Current settings summary',
  'config.summary.inversions': '{count} inversions',
  'config.summary.stringSets': '{count} string sets',
  'config.configure': 'Configure',
  'config.hide': 'Hide settings',

  'audio.settings.heading': 'Audio and tuning',
  'audio.settings.sound': 'App sound',
  'audio.settings.placeSound': 'Sound when placing notes',
  'audio.settings.microphone': 'Microphone for Mode 2',
  'audio.settings.tuning': 'Tuning',
  'audio.settings.tuner': 'Tune guitar',
  'audio.tuner.heading': 'Guitar tuner',
  'audio.tuner.description': 'Select a string, play it open and capture its tuning.',
  'audio.tuner.start': 'Enable microphone',
  'audio.tuner.stop': 'Stop microphone',
  'audio.tuner.waiting': 'Waiting for a note…',
  'audio.tuner.capture': 'Capture tuning',
  'audio.tuner.reset': 'Reset tuning',
  'audio.tuner.close': 'Close',
  'audio.tuner.calibrated': 'Calibrated',
  'audio.tuner.notCalibrated': 'Not calibrated',
  'audio.tuner.error': 'Could not access the microphone.',
  'audio.tuner.selected': 'Selected string',
  'audio.tuner.captured': 'Tuning captured',
  'audio.listenTriad': 'Listen to triad',
  'audio.listenBuilt': 'Listen to what you built',
  'audio.listenCorrect': 'Listen to correct triad',
  'audio.stop': 'Stop sound',

  'recognition.kicker': 'Identify the chord and inversion',
  'recognition.heading': 'What triad do you see on the fretboard?',
  'recognition.description':
    'Look at the finger placement on the active string set and select its root, quality and inversion.',
  'recognition.context': 'Diagram context',
  'recognition.context.frets': 'Frets: {frets}',
  'recognition.reveal.visible': 'Solution visible: {root} {quality} ({inversion})',
  'recognition.reveal.augmented': '3 possible solutions: {roots} as root',
  'recognition.reveal.equivalent': '3 possible solutions: {solutions}',
  'recognition.reveal.hidden': 'Note names hidden until checked',
  'recognition.answer': 'Your answer',
  'recognition.step.root': '1. Root',
  'recognition.rootAria': 'Root',
  'recognition.step.quality': '2. Chord quality',
  'recognition.qualityAria': 'Chord quality',
  'recognition.step.inversion': '3. Inversion',
  'recognition.inversionAria': 'Inversion',
  'recognition.feedback.correct': 'Correct! {root} {quality} | {inversion}.',
  'recognition.feedback.correctAugmented':
    'Correct! You entered one of the 3 possible solutions: {solutions}.',
  'recognition.feedback.correctEquivalent':
    'Correct! You entered one of the 3 possible solutions: {solutions}.',
  'recognition.feedback.equivalences': 'Equivalent readings: {solutions}.',
  'recognition.feedback.wrongInversion':
    'Chord is correct, but the inversion is not. It should be {inversion}.',
  'recognition.feedback.wrongChord':
    'Correct answer: {root} {quality} ({inversion}).',
  'recognition.feedback.solution': 'Solution: {root} {quality} · {inversion}.',
  'recognition.feedback.solutionAugmented': '3 possible solutions: {solutions}.',
  'recognition.feedback.solutionEquivalent': '3 possible solutions: {solutions}.',
  'recognition.fretboardAria': 'Triad diagram to recognize on the fretboard',

  'construction.kicker': 'Build on the fretboard',
  'construction.description':
    'Place the 3 triad notes on the active string set.',
  'construction.param.quality': 'Quality',
  'construction.param.inversion': 'Inversion',
  'construction.param.strings': 'Strings',
  'construction.board.heading': 'Interactive fretboard',
  'construction.board.placed': 'Placed notes',
  'construction.board.prevAria': 'Move fretboard to lower frets',
  'construction.board.nextAria': 'Move fretboard to higher frets',
  'construction.placedEntry': 'String {string}: fret {fret} ({note})',
  'construction.feedback.incomplete':
    'Place a note on each of the 3 active strings before checking.',
  'construction.feedback.correct': 'Correct! {root} {quality} ({inversion}).',
  'construction.feedback.wrongInversion':
    'Correct notes, but the requested inversion is missing ({cipher}).',
  'construction.feedback.wrongPosition':
    'Incorrect position for {root} {quality} ({cipher}).',
  'construction.feedback.expected': 'Expected: {notes}',
  'construction.feedback.solution': 'Solution shown · Frets {frets}',
  'construction.equivalences': 'It can also be read as: {solutions}.',
  'construction.fretboardAria':
    'Interactive 12-fret fretboard for building triads, frets {start} to {end}',

  'session.title': 'Session summary',
  'session.exercises': 'Exercises',
  'session.score': 'Correct',
  'session.accuracy': 'Accuracy',
  'session.empty': "You haven't checked any exercise in this session yet.",
  'session.continue': 'Keep practicing',
  'session.back': 'Back to menu',
};

const dictionaries: Record<Language, Record<TranslationKey, string>> = { es, en };

export function translate(
  language: Language,
  key: TranslationKey,
  params?: TranslationParams,
): string {
  let text = dictionaries[language][key] ?? es[key];
  if (params) {
    text = text.replace(/\{(\w+)\}/g, (match, name: string) => {
      const value = params[name];
      return value === undefined ? match : String(value);
    });
  }
  return text;
}

export function qualityTranslationKey(quality: TriadQuality): TranslationKey {
  return `quality.${quality}` as TranslationKey;
}

export function inversionTranslationKey(inversion: Inversion): TranslationKey {
  return `inversion.${inversion}` as TranslationKey;
}

export function stringSetLabelKey(id: StringSetId): TranslationKey {
  return `stringset.${id}.label` as TranslationKey;
}

export function stringSetDescriptionKey(id: StringSetId): TranslationKey {
  return `stringset.${id}.description` as TranslationKey;
}
