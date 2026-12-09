/**
 * CarboScan AI — Sistema Bilingüe (ES / EN)
 * Traduce de forma determinista el texto visible mediante atributos data-i18n
 * y expone helpers para mensajes dinámicos de análisis, galería y simulador.
 */
(function (window) {
    'use strict';

    const DICT = {
        es: {
            // Títulos de página
            'title.home': 'Inicio | CarboScan AI',
            'title.demos': 'Galería de ejemplos | CarboScan AI',
            'title.about': 'Acerca del proyecto | CarboScan AI',
            'title.legal': 'Aviso legal y privacidad | CarboScan AI',

            // Navegación y accesibilidad
            'skip.main': 'Saltar al contenido principal',
            'nav.home': 'Inicio',
            'nav.demos': 'Galería de ejemplos',
            'nav.about': 'Acerca del proyecto',
            'nav.langAria': 'Cambiar idioma a inglés',
            'nav.langShort': 'EN',
            'nav.themeToDark': 'Cambiar a tema oscuro',
            'nav.themeToLight': 'Cambiar a tema claro',
            'nav.menuOpen': 'Abrir menú de navegación',
            'nav.menuClose': 'Cerrar menú de navegación',

            // Footer y estadísticas
            'footer.desc': 'Plataforma de apoyo para la detección no destructiva de carbonatación en concreto mediante visión computacional y modelos de aprendizaje profundo aplicados a la Ingeniería Civil.',
            'footer.navHeading': 'Navegación',
            'footer.contactHeading': 'Contacto',
            'footer.location': 'Edificio A, Ciudad Universitaria, Morelia, Michoacán.',
            'footer.statsHeading': 'Actividad de la plataforma (desde enero de 2026)',
            'footer.statsError': 'No fue posible cargar las métricas en este momento.',
            'footer.copyright': '© 2027 CarboScan AI. Todos los derechos reservados.',
            'footer.institution': 'Facultad de Ingeniería Civil, Universidad Michoacana de San Nicolás de Hidalgo.',
            'stats.totalVisits': 'Visitas totales',
            'stats.uniqueUsers': 'Usuarios únicos',
            'stats.topPage': 'Sección más visitada',
            'stats.avgSession': 'Sesión promedio',
            'stats.monthlyGrowth': 'Crecimiento mensual',
            'stats.lastAccess': 'Último acceso',

            // Inicio — Hero
            'hero.title': 'Detección automatizada de carbonatación en concreto',
            'hero.lead': 'Inspecciona fotografías y videos de núcleos de concreto tratados con fenolftaleína. El modelo YOLOv8 delimita las zonas carbonatadas y alcalinas sanas con métricas de confianza por detección.',
            'hero.ctaAnalyze': 'Analizar muestra',
            'hero.ctaDemos': 'Explorar galería de ejemplos',
            'hero.specArchLabel': 'Arquitectura',
            'hero.specMapLabel': 'Precisión validada (mAP@0.5)',
            'hero.specFormatsLabel': 'Formatos admitidos',
            'hero.specMaxPrefix': 'Hasta',
            'hero.plateTitle': 'Ensayo de referencia con fenolftaleína',
            'hero.legendCarbTitle': 'Concreto carbonatado',
            'hero.legendCarbDetail': 'pH < 9.5 (incoloro)',
            'hero.legendHealthyTitle': 'Concreto sano alcalino',
            'hero.legendHealthyDetail': 'pH ≥ 9.5 (magenta)',

            // Inicio — Sección Interactiva de Carbonatación
            'carb.heading': '¿Qué es la carbonatación en el concreto y por qué detectarla?',
            'carb.subcopy': 'Explora interactivamente el avance del dióxido de carbono desde la superficie hasta el acero de refuerzo y comprende el papel del ensayo con fenolftaleína.',
            'carb.tabWhat': '¿Qué es?',
            'carb.tabHow': '¿Cómo ocurre?',
            'carb.tabWhy': '¿Por qué detectarla?',
            'carb.whatTitle': 'Pérdida progresiva de alcalinidad en la matriz de cemento',
            'carb.whatBody': 'El concreto recién endurecido mantiene un pH altamente alcalino (entre 12.5 y 13.5) que protege químicamente al acero de refuerzo. La carbonatación ocurre cuando el CO₂ atmosférico neutraliza esa alcalinidad, reduciendo el pH por debajo de 9.5.',
            'carb.whatFact': 'En la prueba con fenolftaleína, el concreto sano vira a magenta intenso y el concreto carbonatado permanece incoloro.',
            'carb.howTitle': 'Difusión de CO₂ y transformación química en los poros',
            'carb.howBody': 'El CO₂ del ambiente difunde a través de los poros capilares parcialmente húmedos y reacciona con el hidróxido de calcio Ca(OH)₂ formado durante la hidratación del cemento, produciendo carbonato de calcio (CaCO₃) y agua.',
            'carb.howFact': 'El avance del frente sigue aproximadamente la ley de raíz cuadrada del tiempo: d_c = k · √t.',
            'carb.whyTitle': 'Prevención de la corrosión del acero y daños estructurales',
            'carb.whyBody': 'Mientras el frente carbonatado no alcanza la varilla, el acero conserva su película pasiva protectora. Al llegar al recubrimiento, la película se rompe y el acero comienza a corroerse, expandiéndose y provocando fisuración y desprendimientos.',
            'carb.whyFact': 'Detectarla a tiempo con visión computacional acelera el diagnóstico preventivo en puentes, columnas y losas.',
            'carb.simTitle': 'Simulador del frente de carbonatación (c = 25 mm)',
            'carb.simSliderLabel': 'Tiempo de exposición ambiental',
            'carb.simYearsUnit': 'años',
            'carb.stage0': '0 años: Alcalino',
            'carb.stage10': '10 años: Difusión',
            'carb.stage25': '25 años: Avance',
            'carb.stage45': '45 años: Riesgo en acero',
            'carb.metricDepth': 'Profundidad estimada (d_c)',
            'carb.metricPh': 'pH junto al acero',
            'carb.metricStatus': 'Estado del acero',
            'carb.metricReaction': 'Reacción dominante',
            'carb.statusSafe': 'Protegido (pasivo)',
            'carb.statusWatch': 'Frente en aproximación',
            'carb.statusRisk': 'Despasivado (riesgo de corrosión)',
            'carb.svgSurface': 'Superficie expuesta (CO₂)',
            'carb.svgCarbonated': 'Zona carbonatada (incolora)',
            'carb.svgAlkaline': 'Zona sana alcalina (magenta)',
            'carb.svgRebar': 'Acero de refuerzo (c = 25 mm)',

            // Inicio — Flujo 3 etapas
            'workflow.heading': 'Flujo de inspección en tres etapas',
            'workflow.subcopy': 'Del registro fotográfico o de video al resumen cuantitativo de detecciones en un solo entorno.',
            'workflow.step1Title': 'Carga de imagen o video',
            'workflow.step1Body': 'Admite fotografías de alta resolución y secuencias de video de hasta 100 MB con validación automática de formato y tamaño.',
            'workflow.step2Title': 'Inferencia con YOLOv8',
            'workflow.step2Body': 'El modelo identifica regiones incoloras y zonas teñidas en magenta por fenolftaleína, evaluando cada fotografía o fotograma de video de forma asíncrona.',
            'workflow.step2Chip1': 'Umbral conf. 0.25',
            'workflow.step2Chip2': 'Cuadro por cuadro',
            'workflow.step3Title': 'Comparación y métricas',
            'workflow.step3Body': 'Visualiza la muestra original junto con la salida anotada y consulta la tabla de clases detectadas con el porcentaje de confianza obtenido.',
            'workflow.step3Chip1': 'Vista comparativa',
            'workflow.step3Chip2': 'Resumen cuantitativo',

            // Inicio — Panel de carga
            'upload.heading': 'Panel de procesamiento de muestras',
            'upload.subcopy': 'Selecciona o arrastra una fotografía o un video de tu espécimen para ejecutar la detección de carbonatación.',
            'upload.dropTitle': 'Selecciona, arrastra o pega (Ctrl+V) un archivo',
            'upload.hint': 'Formatos permitidos: JPG, PNG, WEBP, MP4, AVI, MOV (límite {max} MB). También puedes pegar una imagen con Ctrl+V.',
            'upload.downloadResult': 'Descargar resultado',
            'upload.exportCsv': 'Exportar CSV',
            'upload.ready': 'Archivo listo para procesar ({size} MB).',
            'upload.clear': 'Quitar archivo',
            'upload.progressNote': 'Los videos de mayor duración pueden requerir varios minutos de procesamiento.',
            'upload.submit': 'Analizar muestra',
            'upload.submitting': 'Analizando muestra…',
            'upload.errNoFile': 'Selecciona una imagen o un video antes de iniciar el análisis.',
            'upload.errFormat': 'Formato de archivo no compatible. Carga una imagen (JPG, PNG, WEBP) o un video (MP4, AVI, MOV).',
            'upload.errSize': 'El archivo supera el límite permitido de {max} MB. Comprime el archivo o selecciona uno de menor tamaño.',
            'upload.statusUploading': 'Subiendo archivo al servidor…',
            'upload.statusVideo': 'Extrayendo fotogramas y analizando video…',
            'upload.statusImage': 'Ejecutando inferencia YOLOv8…',
            'upload.statusDone': 'Análisis completado.',
            'upload.resultsHeading': 'Resultados del análisis',
            'upload.resultsSubcopy': 'Comparación entre el archivo original y las detecciones generadas por el modelo YOLOv8.',
            'upload.origCard': 'Archivo original',
            'upload.modelCard': 'Salida del modelo',
            'upload.tableCard': 'Resumen cuantitativo',
            'upload.foundInfo': 'Análisis completado. Se registraron {count} hallazgos en la muestra.',
            'upload.noneInfo': 'Análisis completado sin detecciones de carbonatación en esta muestra.',
            'upload.noneBody': 'No se registraron detecciones por encima del umbral de confianza (0.25). Prueba con una toma perpendicular y con iluminación uniforme.',
            'upload.kpiVideo': 'Fotogramas con detecciones:',
            'upload.kpiImage': 'Total de detecciones encontradas:',
            'upload.colIndex': 'Índice',
            'upload.colClass': 'Clase detectada',
            'upload.colRaw': 'Etiqueta del modelo',
            'upload.colConf': 'Confianza',
            'upload.badgeHealthy': 'Concreto sano (no carbonatado)',
            'upload.badgeCarbonated': 'Concreto carbonatado',

            // Demos
            'demos.title': 'Galería de muestras validadas',
            'demos.lead': 'Explora fotografías y videos reales de núcleos de concreto tratados con fenolftaleína. Compara el archivo original frente a la salida procesada por el modelo YOLOv8.',
            'demos.sidebarTitle': 'Muestras disponibles',
            'demos.filesSuffix': 'archivos',
            'demos.tabSplit': 'Lado a lado',
            'demos.tabOrig': 'Original',
            'demos.tabProc': 'Modelo YOLOv8',
            'demos.paneOrig': 'Archivo original',
            'demos.paneProc': 'Salida del modelo YOLOv8',
            'demos.pending': 'Procesamiento en curso… Actualiza la página en unos momentos.',
            'demos.typeVideo': 'Video de inspección (secuencia de fotogramas)',
            'demos.typeImage': 'Fotografía estática de núcleo de concreto',
            'demos.ctaAnalyze': 'Analizar tu propia muestra',
            'demos.emptyTitle': 'No hay muestras disponibles',
            'demos.emptyBody': 'No se encontraron archivos de demostración en',
            'demos.legendCarb': 'Concreto carbonatado (pH < 9.5)',
            'demos.legendHealthy': 'Concreto sano (pH ≥ 9.5)',

            // Acerca del proyecto
            'about.title': 'Acerca de CarboScan AI',
            'about.lead': 'Investigación aplicada que integra Ingeniería Civil, Física de Materiales y visión por computadora para automatizar la evaluación de carbonatación en estructuras de concreto.',
            'about.missionTitle': 'Propósito del proyecto',
            'about.missionBody': 'Proveer a ingenieros civiles, laboratorios de materiales e investigadores una herramienta automatizada y no destructiva para detectar la carbonatación en concreto. Al reemplazar la delimitación manual subjetiva mediante visión computacional, se reducen los tiempos de inspección y se facilita el monitoreo preventivo del patrimonio estructural.',
            'about.chemTitle': 'Principio del ensayo con fenolftaleína',
            'about.chemBody': 'El dióxido de carbono (CO₂) penetra en la matriz porosa del concreto y reduce su alcalinidad. Al rociar fenolftaleína sobre una fractura fresca, las zonas sanas (pH ≥ 9.5) viran a magenta intenso, mientras que las zonas carbonatadas (pH < 9.5) permanecen incoloras.',
            'about.pillarsTitle': 'Fundamentos técnicos',
            'about.p1Title': 'Rigor experimental',
            'about.p1Body': 'Modelo entrenado sobre el conjunto de datos curado ConcreteCARB, integrado por ensayos con fenolftaleína validados por especialistas en materiales.',
            'about.p2Title': 'Detección con YOLOv8',
            'about.p2Body': 'Arquitectura de detección de objetos ajustada mediante aprendizaje por transferencia para operar tanto en fotografías de alta resolución como en secuencias de video.',
            'about.p3Title': 'Prevención estructural',
            'about.p3Body': 'Detectar de forma temprana la pérdida de pasivación del concreto ayuda a prevenir la corrosión del acero de refuerzo en puentes, edificaciones y obra civil.',
            'about.methTitle': 'Metodología científica',
            'about.methSub': 'Flujo experimental seguido en la Facultad de Ingeniería Civil de la UMSNH para construir y validar el detector.',
            'about.f1Tag': 'Fase 01',
            'about.f1Title': 'Recolección de especímenes',
            'about.f1Body': 'Preparación de núcleos de concreto, aplicación del indicador químico de fenolftaleína y captura fotográfica bajo condiciones controladas de iluminación.',
            'about.f2Tag': 'Fase 02',
            'about.f2Title': 'Anotación especializada',
            'about.f2Body': 'Etiquetado manual de regiones carbonatadas (incoloras) y no carbonatadas (magenta) supervisado por investigadores en materiales de construcción.',
            'about.f3Tag': 'Fase 03',
            'about.f3Title': 'Entrenamiento y ajuste',
            'about.f3Body': 'Ajuste fino de la arquitectura YOLOv8 mediante aprendizaje por transferencia, optimizando hiperparámetros y funciones de pérdida.',
            'about.f4Tag': 'Fase 04',
            'about.f4Title': 'Validación ciega',
            'about.f4Body': 'Evaluación sobre imágenes y videos independientes no vistos durante el entrenamiento, alcanzando un mAP@0.5 superior al 92 %.',
            'about.teamTitle': 'Equipo de investigación',
            'about.teamSub': 'Investigadores y colaboradores detrás de ConcreteCARB, la formulación matemática y la arquitectura de detección.',
            'about.piTitle': 'Investigadores principales',
            'about.collabTitle': 'Colaboradores',
            'about.skillJagt': 'Aplicaciones de Ingeniería e IA',
            'about.skillMota': 'Matemática Aplicada y Diferencias Finitas',
            'about.skillMaterials': 'Ingeniería Civil y Materiales de Construcción',
            'about.skillTinoco': 'Métodos Numéricos y Computación',
            'about.skillArias': 'Ingeniería Física y Modelación',
            'about.degPhysEng': 'Doctorado en Ciencias en Ingeniería Física',
            'about.degMath': 'Doctorado en Ciencias Matemáticas',
            'about.roleCollabM': 'Colaborador',
            'about.roleCollabF': 'Colaboradora',
            'about.pubTitle': 'Publicaciones científicas asociadas',
            'about.pubPublishedIn': 'publicado en',
            'about.viewScienceDirect': 'Ver en ScienceDirect',
            'about.citeTitle': 'Cómo citar ConcreteCARB (BibTeX)',
            'about.copyBibtex': 'Copiar BibTeX',
            'about.copiedBibtex': 'BibTeX copiado',
            'about.modelPolicy': 'Política de acceso a los pesos: los pesos entrenados de CarboScan AI se mantienen bajo lineamientos institucionales de la UMSNH y SIIIA MATH.',

            // Legal, privacidad, cookies y términos
            'legal.title': 'Privacidad, cookies y términos de uso',
            'legal.lead': 'Información transparente sobre el tratamiento de archivos subidos, almacenamiento local en tu navegador y condiciones de uso de CarboScan AI v1.0.3.',
            'legal.navPrivacy': 'Aviso de privacidad',
            'legal.navCookies': 'Política de cookies',
            'legal.navTerms': 'Términos y condiciones',
            'legal.privacyTitle': 'Aviso de privacidad',
            'legal.privacyP1': 'CarboScan AI es una plataforma académica y de investigación desarrollada en la Facultad de Ingeniería Civil de la Universidad Michoacana de San Nicolás de Hidalgo (UMSNH). No solicitamos registro de cuentas, contraseñas ni datos personales sensibles para utilizar el analizador.',
            'legal.privacyP2': 'Las fotografías y videos de especímenes de concreto cargados por el usuario se procesan temporalmente en el servidor exclusivamente para ejecutar la inferencia del modelo de detección de carbonatación y mostrar los resultados comparativos en pantalla.',
            'legal.privacyLi1': 'Retención automática limitada: las imágenes cargadas y procesadas se eliminan automáticamente después de 48 horas; los archivos de video se eliminan después de 24 horas mediante el servicio programado de limpieza.',
            'legal.privacyLi2': 'Identificadores aleatorios: cada archivo cargado recibe un nombre aleatorio (UUID) y no se vincula a perfiles personales.',
            'legal.privacyLi3': 'Métricas agregadas: la plataforma registra únicamente un contador agregado de visitas y la fecha del último acceso, sin almacenar direcciones IP ni huellas de seguimiento individual.',
            'legal.privacyLi4': 'Contacto para privacidad y retiro inmediato de muestras: jose.alberto.guzman@umich.mx.',
            'legal.cookiesTitle': 'Política de cookies y almacenamiento local',
            'legal.cookiesP1': 'CarboScan AI no utiliza cookies publicitarias, píxeles de rastreo ni herramientas de analítica de terceros. Únicamente empleamos almacenamiento local del navegador (localStorage) estrictamente funcional para recordar tus preferencias de interfaz:',
            'legal.cookiesP2': 'Puedes borrar estas claves en cualquier momento desde la configuración de tu navegador sin afectar el funcionamiento del detector.',
            'legal.colKey': 'Clave',
            'legal.colType': 'Tipo',
            'legal.colPurpose': 'Finalidad',
            'legal.colDuration': 'Duración',
            'legal.cookieTheme': 'Recuerda tu preferencia de modo claro u oscuro.',
            'legal.cookieLang': 'Conserva el idioma seleccionado (español o inglés).',
            'legal.cookieNotice': 'Evita mostrar repetidamente el aviso de almacenamiento funcional una vez aceptado.',
            'legal.cookiePersist': 'Hasta que limpies datos del navegador',
            'legal.termsTitle': 'Términos y condiciones de uso',
            'legal.termsP1': 'Al utilizar CarboScan AI aceptas las siguientes condiciones de uso aplicables a la versión v1.0.3 (2027):',
            'legal.termsLi1': 'Alcance técnico: las detecciones generadas por el modelo YOLOv8 constituyen una herramienta de apoyo para inspección preliminar e investigación. No sustituyen ensayos normativos certificados ni el dictamen firmado por un ingeniero estructural o laboratorio acreditado.',
            'legal.termsLi2': 'Uso responsable: el usuario se compromete a cargar únicamente imágenes y videos técnicos relacionados con estructuras y ensayos de concreto, respetando el límite de tamaño de 100 MB y evitando contenido ilícito o confidencial de terceros.',
            'legal.termsLi3': 'Propiedad intelectual y cita académica: el código fuente de la plataforma se distribuye bajo licencia MIT. Si empleas resultados o referencias del conjunto de datos ConcreteCARB en publicaciones científicas, cita el artículo en ScienceDirect (Data in Brief, 2026, DOI: 10.1016/j.dib.2026.112493).',
            'legal.termsLi4': 'Disponibilidad del servicio: la plataforma se ofrece tal cual, con fines académicos y demostrativos, sin garantía de disponibilidad ininterrumpida.',
            'banner.text': 'Usamos almacenamiento local estrictamente funcional (tema e idioma) sin cookies de rastreo. Las muestras cargadas se eliminan automáticamente.',
            'banner.details': 'Privacidad y términos',
            'banner.accept': 'Entendido'
        },

        en: {
            // Page titles
            'title.home': 'Home | CarboScan AI',
            'title.demos': 'Sample Gallery | CarboScan AI',
            'title.about': 'About the Project | CarboScan AI',
            'title.legal': 'Privacy & Terms | CarboScan AI',

            // Navigation & accessibility
            'skip.main': 'Skip to main content',
            'nav.home': 'Home',
            'nav.demos': 'Sample Gallery',
            'nav.about': 'About',
            'nav.langAria': 'Switch language to Spanish',
            'nav.langShort': 'ES',
            'nav.themeToDark': 'Switch to dark theme',
            'nav.themeToLight': 'Switch to light theme',
            'nav.menuOpen': 'Open navigation menu',
            'nav.menuClose': 'Close navigation menu',

            // Footer & stats
            'footer.desc': 'Non-destructive support platform for concrete carbonation detection using computer vision and deep learning models applied to Civil Engineering.',
            'footer.navHeading': 'Navigation',
            'footer.contactHeading': 'Contact',
            'footer.location': 'Building A, University City, Morelia, Michoacán, Mexico.',
            'footer.statsHeading': 'Platform activity (since January 2026)',
            'footer.statsError': 'Unable to load platform metrics at this time.',
            'footer.copyright': '© 2027 CarboScan AI. All rights reserved.',
            'footer.institution': 'Faculty of Civil Engineering, Universidad Michoacana de San Nicolás de Hidalgo.',
            'stats.totalVisits': 'Total visits',
            'stats.uniqueUsers': 'Unique users',
            'stats.topPage': 'Most visited section',
            'stats.avgSession': 'Average session',
            'stats.monthlyGrowth': 'Monthly growth',
            'stats.lastAccess': 'Last access',

            // Home — Hero
            'hero.title': 'Automated concrete carbonation detection',
            'hero.lead': 'Inspect photographs and videos of concrete cores treated with phenolphthalein. Our YOLOv8 model outlines carbonated and healthy alkaline zones with per-detection confidence scores.',
            'hero.ctaAnalyze': 'Analyze specimen',
            'hero.ctaDemos': 'Explore sample gallery',
            'hero.specArchLabel': 'Architecture',
            'hero.specMapLabel': 'Validated accuracy (mAP@0.5)',
            'hero.specFormatsLabel': 'Supported files',
            'hero.specMaxPrefix': 'Up to',
            'hero.plateTitle': 'Phenolphthalein reference test',
            'hero.legendCarbTitle': 'Carbonated concrete',
            'hero.legendCarbDetail': 'pH < 9.5 (colorless)',
            'hero.legendHealthyTitle': 'Healthy alkaline concrete',
            'hero.legendHealthyDetail': 'pH ≥ 9.5 (magenta)',

            // Home — Interactive Carbonation Section
            'carb.heading': 'What is concrete carbonation and why detect it?',
            'carb.subcopy': 'Interactively explore how carbon dioxide advances from the concrete surface toward reinforcing steel and why phenolphthalein inspection matters.',
            'carb.tabWhat': 'What is it?',
            'carb.tabHow': 'How does it happen?',
            'carb.tabWhy': 'Why detect it?',
            'carb.whatTitle': 'Progressive loss of alkalinity inside the cement matrix',
            'carb.whatBody': 'Freshly hardened concrete maintains a highly alkaline pH (12.5 to 13.5) that chemically shields steel reinforcement. Carbonation occurs when atmospheric CO₂ neutralizes that alkalinity, lowering pH below 9.5.',
            'carb.whatFact': 'Under phenolphthalein spray, healthy alkaline concrete turns vivid magenta while carbonated concrete remains colorless.',
            'carb.howTitle': 'CO₂ diffusion and chemical transformation in concrete pores',
            'carb.howBody': 'Ambient CO₂ diffuses through partially moist capillary pores and reacts with calcium hydroxide Ca(OH)₂ produced during cement hydration, forming calcium carbonate (CaCO₃) and water.',
            'carb.howFact': 'Front progression approximately follows Fick’s square-root law: d_c = k · √t.',
            'carb.whyTitle': 'Preventing rebar corrosion and structural spalling',
            'carb.whyBody': 'As long as the carbonation front stays above the reinforcing bar, the steel keeps its passive oxide layer. Once the front reaches cover depth, depassivation begins and corrosion expands the steel, cracking and spalling the concrete.',
            'carb.whyFact': 'Early automated detection accelerates preventive diagnostics on bridges, columns, and slabs.',
            'carb.simTitle': 'Carbonation front simulator (cover c = 25 mm)',
            'carb.simSliderLabel': 'Environmental exposure time',
            'carb.simYearsUnit': 'years',
            'carb.stage0': '0 yr: Alkaline',
            'carb.stage10': '10 yr: Diffusion',
            'carb.stage25': '25 yr: Advancing',
            'carb.stage45': '45 yr: Rebar risk',
            'carb.metricDepth': 'Estimated depth (d_c)',
            'carb.metricPh': 'pH at rebar',
            'carb.metricStatus': 'Rebar status',
            'carb.metricReaction': 'Primary reaction',
            'carb.statusSafe': 'Protected (passive)',
            'carb.statusWatch': 'Front approaching',
            'carb.statusRisk': 'Depassivated (corrosion risk)',
            'carb.svgSurface': 'Exposed surface (CO₂)',
            'carb.svgCarbonated': 'Carbonated zone (colorless)',
            'carb.svgAlkaline': 'Healthy alkaline zone (magenta)',
            'carb.svgRebar': 'Steel rebar (c = 25 mm)',

            // Home — 3-step workflow
            'workflow.heading': 'Three-stage inspection workflow',
            'workflow.subcopy': 'From laboratory imagery or inspection video to quantitative detection tables in one workspace.',
            'workflow.step1Title': 'Upload image or video',
            'workflow.step1Body': 'Accepts high-resolution photos and inspection videos up to 100 MB with automatic format and file-size validation.',
            'workflow.step2Title': 'YOLOv8 inference',
            'workflow.step2Body': 'The model identifies colorless carbonated zones and phenolphthalein-magenta alkaline zones asynchronously on images and video frames.',
            'workflow.step2Chip1': 'Conf. threshold 0.25',
            'workflow.step2Chip2': 'Frame by frame',
            'workflow.step3Title': 'Compare and review metrics',
            'workflow.step3Body': 'Review the original specimen side by side with model annotations and inspect detected classes with confidence percentages.',
            'workflow.step3Chip1': 'Comparative view',
            'workflow.step3Chip2': 'Quantitative summary',

            // Home — Upload panel
            'upload.heading': 'Specimen processing workspace',
            'upload.subcopy': 'Select or drop a concrete specimen photograph or video to run carbonation detection.',
            'upload.dropTitle': 'Select, drop, or paste (Ctrl+V) a file',
            'upload.hint': 'Supported formats: JPG, PNG, WEBP, MP4, AVI, MOV (max {max} MB). You can also paste an image with Ctrl+V.',
            'upload.downloadResult': 'Download result',
            'upload.exportCsv': 'Export CSV',
            'upload.ready': 'File ready to process ({size} MB).',
            'upload.clear': 'Remove file',
            'upload.progressNote': 'Longer video files may take several minutes to process.',
            'upload.submit': 'Analyze specimen',
            'upload.submitting': 'Analyzing specimen…',
            'upload.errNoFile': 'Select an image or video before starting the analysis.',
            'upload.errFormat': 'Unsupported file format. Upload an image (JPG, PNG, WEBP) or video (MP4, AVI, MOV).',
            'upload.errSize': 'File exceeds the {max} MB limit. Compress the file or select a smaller specimen.',
            'upload.statusUploading': 'Uploading file to server…',
            'upload.statusVideo': 'Extracting frames and analyzing video…',
            'upload.statusImage': 'Running YOLOv8 inference…',
            'upload.statusDone': 'Analysis completed.',
            'upload.resultsHeading': 'Analysis results',
            'upload.resultsSubcopy': 'Comparison between the original input and detections produced by the YOLOv8 model.',
            'upload.origCard': 'Original file',
            'upload.modelCard': 'Model output',
            'upload.tableCard': 'Quantitative summary',
            'upload.foundInfo': 'Analysis completed. {count} detections recorded in this specimen.',
            'upload.noneInfo': 'Analysis completed with no carbonation detections in this specimen.',
            'upload.noneBody': 'No detections exceeded the confidence threshold (0.25). Try a sharper perpendicular shot with uniform lighting.',
            'upload.kpiVideo': 'Frames with detections:',
            'upload.kpiImage': 'Total detections found:',
            'upload.colIndex': 'Index',
            'upload.colClass': 'Detected class',
            'upload.colRaw': 'Model label',
            'upload.colConf': 'Confidence',
            'upload.badgeHealthy': 'Healthy concrete (non-carbonated)',
            'upload.badgeCarbonated': 'Carbonated concrete',

            // Demos
            'demos.title': 'Validated specimen gallery',
            'demos.lead': 'Explore real photographs and videos of concrete cores treated with phenolphthalein. Compare the original file against the YOLOv8 output.',
            'demos.sidebarTitle': 'Available specimens',
            'demos.filesSuffix': 'files',
            'demos.tabSplit': 'Side by side',
            'demos.tabOrig': 'Original',
            'demos.tabProc': 'YOLOv8 model',
            'demos.paneOrig': 'Original file',
            'demos.paneProc': 'YOLOv8 model output',
            'demos.pending': 'Processing in progress… Refresh the page in a few moments.',
            'demos.typeVideo': 'Inspection video (frame sequence)',
            'demos.typeImage': 'Static concrete core photograph',
            'demos.ctaAnalyze': 'Analyze your own specimen',
            'demos.emptyTitle': 'No specimens available',
            'demos.emptyBody': 'No demo files were found in',
            'demos.legendCarb': 'Carbonated concrete (pH < 9.5)',
            'demos.legendHealthy': 'Healthy concrete (pH ≥ 9.5)',

            // About
            'about.title': 'About CarboScan AI',
            'about.lead': 'Applied research combining Civil Engineering, Materials Physics, and computer vision to automate carbonation assessment in concrete structures.',
            'about.missionTitle': 'Project purpose',
            'about.missionBody': 'Provide civil engineers, materials laboratories, and researchers with an automated, non-destructive tool to detect concrete carbonation. Replacing manual boundary estimation with computer vision reduces inspection time and supports preventive structural health monitoring.',
            'about.chemTitle': 'Phenolphthalein test principle',
            'about.chemBody': 'Carbon dioxide (CO₂) penetrates concrete pores and lowers alkalinity. When phenolphthalein is sprayed on a fresh fracture, healthy zones (pH ≥ 9.5) turn vivid magenta while carbonated zones (pH < 9.5) remain colorless.',
            'about.pillarsTitle': 'Technical foundations',
            'about.p1Title': 'Experimental rigor',
            'about.p1Body': 'Model trained on the curated ConcreteCARB dataset of phenolphthalein tests validated by construction materials specialists.',
            'about.p2Title': 'YOLOv8 detection',
            'about.p2Body': 'Object detection architecture fine-tuned via transfer learning to run on both high-resolution laboratory photographs and inspection videos.',
            'about.p3Title': 'Structural prevention',
            'about.p3Body': 'Early detection of concrete depassivation helps prevent reinforcing steel corrosion in bridges, buildings, and civil infrastructure.',
            'about.methTitle': 'Scientific methodology',
            'about.methSub': 'Experimental workflow carried out at the Faculty of Civil Engineering (UMSNH) to build and validate the detector.',
            'about.f1Tag': 'Phase 01',
            'about.f1Title': 'Specimen collection',
            'about.f1Body': 'Preparation of concrete cores, phenolphthalein indicator spraying, and image capture under controlled laboratory lighting.',
            'about.f2Tag': 'Phase 02',
            'about.f2Title': 'Expert annotation',
            'about.f2Body': 'Manual labeling of carbonated (colorless) and non-carbonated (magenta) regions supervised by materials engineering specialists.',
            'about.f3Tag': 'Phase 03',
            'about.f3Title': 'Training and fine-tuning',
            'about.f3Body': 'Fine-tuning of the YOLOv8 architecture with transfer learning, optimizing hyperparameters and loss functions.',
            'about.f4Tag': 'Phase 04',
            'about.f4Title': 'Blind validation',
            'about.f4Body': 'Evaluation on unseen images and videos, achieving mAP@0.5 above 92 % for carbonation detection.',
            'about.teamTitle': 'Research team',
            'about.teamSub': 'Researchers and collaborators behind ConcreteCARB, mathematical formulation, and detection architecture.',
            'about.piTitle': 'Principal investigators',
            'about.collabTitle': 'Collaborators',
            'about.skillJagt': 'Engineering Applications & AI',
            'about.skillMota': 'Applied Math & Finite Differences',
            'about.skillMaterials': 'Civil Engineering & Construction Materials',
            'about.skillTinoco': 'Numerical Methods & Computation',
            'about.skillArias': 'Engineering Physics & Modeling',
            'about.degPhysEng': 'Ph.D. in Physical Engineering Sciences',
            'about.degMath': 'Ph.D. in Mathematical Sciences',
            'about.roleCollabM': 'Collaborator',
            'about.roleCollabF': 'Collaborator',
            'about.pubTitle': 'Associated scientific publications',
            'about.pubPublishedIn': 'published in',
            'about.viewScienceDirect': 'View on ScienceDirect',
            'about.citeTitle': 'How to cite ConcreteCARB (BibTeX)',
            'about.copyBibtex': 'Copy BibTeX',
            'about.copiedBibtex': 'BibTeX copied',
            'about.modelPolicy': 'Model weights access policy: trained weights for CarboScan AI are maintained under UMSNH and SIIIA MATH institutional research guidelines.',

            // Legal, privacy, cookies & terms
            'legal.title': 'Privacy, cookies, and terms of use',
            'legal.lead': 'Transparent information about uploaded file handling, browser local storage, and terms of use for CarboScan AI v1.0.3.',
            'legal.navPrivacy': 'Privacy notice',
            'legal.navCookies': 'Cookie policy',
            'legal.navTerms': 'Terms and conditions',
            'legal.privacyTitle': 'Privacy notice',
            'legal.privacyP1': 'CarboScan AI is an academic and research platform developed at the Faculty of Civil Engineering, Universidad Michoacana de San Nicolás de Hidalgo (UMSNH). We do not require account registration, passwords, or sensitive personal data to use the analyzer.',
            'legal.privacyP2': 'Concrete specimen photographs and videos uploaded by users are temporarily processed on the server solely to run carbonation detection inference and display comparative results.',
            'legal.privacyLi1': 'Limited automatic retention: uploaded and processed images are automatically deleted after 48 hours; video files are deleted after 24 hours by the scheduled cleanup service.',
            'legal.privacyLi2': 'Random identifiers: every uploaded file is assigned a random UUID filename and is never tied to personal profiles.',
            'legal.privacyLi3': 'Aggregated metrics: the platform only records an aggregated visit counter and latest access timestamp, without storing IP addresses or individual tracking fingerprints.',
            'legal.privacyLi4': 'Privacy inquiries and immediate specimen removal requests: jose.alberto.guzman@umich.mx.',
            'legal.cookiesTitle': 'Cookie and local storage policy',
            'legal.cookiesP1': 'CarboScan AI does not use advertising cookies, tracking pixels, or third-party analytics tools. We only use strictly functional browser local storage (localStorage) to remember your interface preferences:',
            'legal.cookiesP2': 'You can clear these keys at any time from your browser settings without affecting detection functionality.',
            'legal.colKey': 'Key',
            'legal.colType': 'Type',
            'legal.colPurpose': 'Purpose',
            'legal.colDuration': 'Retention',
            'legal.cookieTheme': 'Remembers your light or dark theme preference.',
            'legal.cookieLang': 'Stores your selected interface language (Spanish or English).',
            'legal.cookieNotice': 'Prevents repeating the functional storage notice once acknowledged.',
            'legal.cookiePersist': 'Until you clear browser site data',
            'legal.termsTitle': 'Terms and conditions of use',
            'legal.termsP1': 'By using CarboScan AI you agree to the following terms applicable to version v1.0.3 (2027):',
            'legal.termsLi1': 'Technical scope: YOLOv8 detections are provided as a decision-support tool for preliminary inspection and research. They do not replace standardized laboratory tests or certified structural engineering reports.',
            'legal.termsLi2': 'Responsible use: users agree to upload only technical concrete imagery and videos within the 100 MB limit, avoiding unlawful or confidential third-party material.',
            'legal.termsLi3': 'Intellectual property and academic citation: platform source code is distributed under the MIT License. If you reference results or the ConcreteCARB dataset in scientific publications, please cite ScienceDirect (Data in Brief, 2026, DOI: 10.1016/j.dib.2026.112493).',
            'legal.termsLi4': 'Service availability: the platform is provided as-is for academic and demonstration purposes without uptime guarantees.',
            'banner.text': 'We use strictly functional local storage (theme and language) with no tracking cookies. Uploaded specimens are deleted automatically.',
            'banner.details': 'Privacy & terms',
            'banner.accept': 'Understood'
        }
    };

    function getLang() {
        const current = document.documentElement.getAttribute('lang');
        return current === 'en' ? 'en' : 'es';
    }

    function t(key, vars) {
        const lang = getLang();
        const table = DICT[lang] || DICT.es;
        let text = table[key] !== undefined ? table[key] : (DICT.es[key] || key);
        if (vars) {
            Object.keys(vars).forEach((k) => {
                text = text.replace(new RegExp('\\{' + k + '\\}', 'g'), String(vars[k]));
            });
        }
        return text;
    }

    function applyTranslations(lang) {
        const normalized = lang === 'en' ? 'en' : 'es';
        document.documentElement.setAttribute('lang', normalized);

        try {
            localStorage.setItem('carboscan_lang', normalized);
        } catch (_) {}

        // Actualizar título de página
        const pageKey = document.body ? document.body.dataset.pageTitleKey : null;
        if (pageKey) {
            document.title = t(pageKey);
        }

        // Traducir nodos declarativos
        document.querySelectorAll('[data-i18n]').forEach((el) => {
            const key = el.getAttribute('data-i18n');
            if (!key) return;
            const max = el.getAttribute('data-i18n-max');
            el.textContent = t(key, max ? { max: max } : undefined);
        });

        // Actualizar prefijo Dra. -> Dr. en inglés en tarjetas de equipo cuando corresponda
        document.querySelectorAll('[data-name-es][data-name-en]').forEach((el) => {
            el.textContent = normalized === 'en' ? el.dataset.nameEn : el.dataset.nameEs;
        });

        // Sincronizar botón de idioma
        const langBtn = document.getElementById('lang-toggle');
        if (langBtn) {
            const labelSpan = langBtn.querySelector('.lang-toggle-code');
            if (labelSpan) labelSpan.textContent = t('nav.langShort');
            langBtn.setAttribute('aria-label', t('nav.langAria'));
            langBtn.setAttribute('aria-pressed', normalized === 'en' ? 'true' : 'false');
        }

        // Notificar a componentes dinámicos (stats, simulador, demos, upload)
        window.dispatchEvent(new CustomEvent('carboscan:langchange', { detail: { lang: normalized } }));
    }

    window.CarboI18n = {
        getLang: getLang,
        t: t,
        applyTranslations: applyTranslations
    };
})(window);
