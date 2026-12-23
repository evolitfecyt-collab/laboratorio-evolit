/* ============================================================
   COLECCIÓN DEL LABORATORIO VIRTUAL DE PALEONTOLOGÍA – EVOLIT
   Este es el ÚNICO archivo que hay que editar para cambiar
   fichas o añadir especímenes.

   Reglas básicas:
   · Cada dato va entre comillas y termina en coma.
   · Dentro de un texto no uses comillas rectas ("). Usa « ».
   · Para poner una palabra en cursiva: *Allosaurus*.
   · Un dato vacío ("") aparecerá como «Pendiente de completar».
   · «datosRevisados: false» muestra un aviso en la ficha hasta que
     cotejes los datos con el repositorio y lo cambies a true.
   · No cambies el "id" de una ficha cuyo QR ya se haya impreso:
     el id forma parte de su dirección permanente.
   · El alumnado podría abrir este archivo: no escribas aquí
     las respuestas a las preguntas.
   ============================================================ */

window.EVOLIT = {

  // Déjalo vacío: la aplicación detecta sola su dirección.
  // Rellénalo solo si quieres que los QR usen siempre una dirección
  // concreta, por ejemplo: "https://mi-usuario.github.io/laboratorio-evolit/"
  urlPublica: "",

  especimenes: [

    {
      id: "allosaurus",
      nombreComun: "Cráneo de *Allosaurus*",
      nombreCientifico: "Allosaurus sp.",
      tipo: "fósil",
      modelo: "paso-2/models/allosaurus.glb",
      modeloIOS: "paso-2/models/allosaurus.usdz",
      imagen: "imagenes/allosaurus.jpg",
      procedencia: "La página del modelo lo identifica como *Allosaurus fragilis* e indica que el archivo original procede de Lautenschlager (2015), doi: 10.1098/rsos.150495. El ejemplar de *Allosaurus* de ese estudio es MOR 693, hallado cerca de Shell, Wyoming (Estados Unidos), en la Formación Morrison, Jurásico Superior. Chure y Loewen (2020), doi: 10.7717/peerj.7803, lo asignan a *Allosaurus jimmadseni*.",
      autoria: "Archivo original: Stephan Lautenschlager. Publicación en Sketchfab: ramon.gonzalez.cabrera",
      institucion: "Museum of the Rockies, Bozeman (ejemplar MOR 693)",
      licencia: "CC BY 4.0",
      licenciaUrl: "https://creativecommons.org/licenses/by/4.0/deed.es",
      repositorio: "https://sketchfab.com/3d-models/allosaurus-skull-and-jaw-703839dcc16f4b1fb4dc14bf9d3144c6",
      tamano: "Orientativo: 80 cm de longitud. El archivo original no indica la escala.",
      modificaciones: "Reducción de polígonos, cambio de escala y color neutro añadido (el archivo original no tiene color).",
      pregunta: "Identifica las aberturas situadas por delante y por detrás de la órbita. ¿Cuántas cuentas en cada lado del cráneo? ¿Cuáles encuentras también en el cocodrilo y cuáles no?",
      datosRevisados: true
    },

    {
      id: "cuervo",
      nombreComun: "Cráneo de cuervo",
      nombreCientifico: "Corvus corax",
      tipo: "actual",
      modelo: "paso-2/models/cuervo.glb",
      modeloIOS: "paso-2/models/cuervo.usdz",
      imagen: "imagenes/cuervo.jpg",
      procedencia: "Ejemplar DUNUC 1715 y 1715/1. Microtomografía computarizada (micro-CT). El repositorio no indica la localidad.",
      autoria: "Modelo original: University of Dundee Museum Collections (https://sketchfab.com/3d-models/raven-skull-dc0ed4da5bce44d9a6609a18821c289d). Versión limpia: Kapoff",
      institucion: "D’Arcy Thompson Zoology Museum, University of Dundee",
      licencia: "CC BY 4.0",
      licenciaUrl: "https://creativecommons.org/licenses/by/4.0/deed.es",
      repositorio: "https://sketchfab.com/3d-models/raven-skull-clean-scan-c13aa4ce75764bb1bb67028ee2d97e44",
      tamano: "9,8 cm de longitud, según la escala del archivo.",
      modificaciones: "Reducción de polígonos y color convertido en textura. La versión limpia de partida es prácticamente simétrica: no sirve para estudiar asimetrías.",
      pregunta: "Observa la región situada entre la órbita y la caja craneana. ¿Qué aberturas y barras óseas reconoces? Compárala con la misma región del lagarto ocelado: ¿qué partes te parecen equivalentes y en qué te basas?",
      datosRevisados: true
    },

    {
      id: "cocodrilo",
      nombreComun: "Cráneo de cocodrilo",
      nombreCientifico: "Crocodylus porosus",
      tipo: "actual",
      modelo: "paso-3/models/cocodrilo.glb",
      modeloIOS: "paso-3/models/cocodrilo.usdz",
      imagen: "imagenes/cocodrilo.jpg",
      procedencia: "Cocodrilo marino, ejemplar DUNUC 1520. Digitalizado con escáner de superficie Artec Eva. El repositorio no indica la localidad.",
      autoria: "University of Dundee Museum Collections",
      institucion: "D’Arcy Thompson Zoology Museum, University of Dundee",
      licencia: "CC BY-NC-SA 4.0",
      licenciaUrl: "https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es",
      repositorio: "https://sketchfab.com/3d-models/saltwater-crocodile-skull-7ab8c721e8724897a6d1b8b9c54d4016",
      tamano: "93 cm con la mandíbula, según la escala del archivo. El repositorio indica 70 cm de longitud.",
      modificaciones: "Reducción de polígonos, orientación y color convertido en textura. La versión adaptada conserva la licencia CC BY-NC-SA 4.0.",
      pregunta: "Localiza las órbitas, las aberturas nasales externas y las aberturas situadas por detrás de las órbitas. ¿En qué plano del cráneo se encuentra cada una? ¿Qué hipótesis puedes plantear a partir de esa disposición y qué datos necesitarías para ponerla a prueba?",
      datosRevisados: true
    },

    {
      id: "lagarto-ocelado",
      nombreComun: "Cráneo de lagarto ocelado",
      nombreCientifico: "Timon lepidus",
      tipo: "actual",
      modelo: "paso-3/models/lagarto-ocelado.glb",
      modeloIOS: "paso-3/models/lagarto-ocelado.usdz",
      imagen: "imagenes/lagarto-ocelado.jpg",
      procedencia: "Microtomografía computarizada (micro-CT). Datos: Kavkova et al. (2022), GigaScience, 11, giac016, doi: 10.1093/gigascience/giac016. La página del modelo no indica la localidad.",
      autoria: "Kavkova, M.; Šulcová, M.; Zikmund, T.; Pyszko, M.; Kaiser, J.; Buchtova, M.",
      institucion: "GigaScience Database (repositorio de los datos)",
      licencia: "CC BY 4.0",
      licenciaUrl: "https://creativecommons.org/licenses/by/4.0/deed.es",
      repositorio: "https://sketchfab.com/3d-models/skull-of-timon-lepidus-ocellated-lizard-b25b9ab5fbf54f759a1460b5838d406c",
      tamano: "2,7 cm de longitud, según la escala del archivo. En RA puedes ampliarlo con dos dedos.",
      modificaciones: "Reducción de polígonos, orientación y color neutro añadido (el archivo original no tiene color).",
      pregunta: "Observa la región situada por detrás de la órbita. ¿Qué aberturas reconoces y qué huesos las delimitan? Compárala con la misma región del cráneo de cocodrilo: ¿qué semejanzas y qué diferencias encuentras?",
      datosRevisados: true
    },

    {
      id: "archaeopteryx",
      nombreComun: "*Archaeopteryx*",
      nombreCientifico: "Archaeopteryx siemensii",
      tipo: "fósil",
      modelo: "paso-4/models/archaeopteryx.glb",
      modeloIOS: "paso-4/models/archaeopteryx.usdz",
      imagen: "imagenes/archaeopteryx.jpg",
      vistaInicial: "0deg 85deg auto",
      procedencia: "Molde del ejemplar de Berlín, n.º DUNUC 2704. Digitalizado con escáner de superficie Artec Spider. Es una copia del fósil, no el fósil original.",
      autoria: "University of Dundee Museum Collections",
      institucion: "D’Arcy Thompson Zoology Museum, University of Dundee (molde)",
      licencia: "CC0 1.0 (dominio público)",
      licenciaUrl: "https://creativecommons.org/publicdomain/zero/1.0/deed.es",
      repositorio: "https://sketchfab.com/3d-models/archaeopteryx-fossil-cast-eea4d66eaad34adb80969d9939835d05",
      tamano: "46 × 40 cm, según la escala del archivo. El repositorio indica 59 × 49 cm para el molde.",
      modificaciones: "Reducción de polígonos y color convertido en textura.",
      pregunta: "¿Qué tipos de restos distingues en la losa? Elabora una lista de los caracteres que observas en el cráneo, las extremidades anteriores y la cola. ¿Cuáles encuentras también en el cuervo y cuáles no?",
      datosRevisados: true
    },

    /* ---------- PLANTILLA PARA AÑADIR UN ESPECIMEN ----------
       Copia desde la llave { hasta la llave con coma },  pégala
       justo encima de este recuadro y rellena los datos.
       El id: solo minúsculas sin tildes, números y guiones.

    {
      id: "nuevo-especimen",
      nombreComun: "",
      nombreCientifico: "",
      tipo: "fósil",
      modelo: "models/nuevo-especimen.glb",
      modeloIOS: "models/nuevo-especimen.usdz",
      imagen: "imagenes/nuevo-especimen.jpg",
      procedencia: "",
      autoria: "",
      institucion: "",
      licencia: "",
      licenciaUrl: "",
      repositorio: "",
      tamano: "",
      modificaciones: "",
      pregunta: "",
      datosRevisados: false
    },
    ---------------------------------------------------------- */

  ]
};
