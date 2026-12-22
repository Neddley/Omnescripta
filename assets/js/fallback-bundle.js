// Respaldo local automático para apertura directa vía file:// sin servidor HTTP
export const FALLBACK_MANIFEST = {
  "version": "1.1.0",
  "default_volume": "bom",
  "default_book": "1nephi",
  "default_chapter": 2,
  "volume_keys": [
    "ot",
    "nt",
    "bom",
    "dc",
    "pogp"
  ],
  "book_order": [
    "gen",
    "ex",
    "deut",
    "isa",
    "jer",
    "ezek",
    "matt",
    "john",
    "acts",
    "rev",
    "titlepage",
    "testimonies",
    "1nephi",
    "2nephi",
    "jacob",
    "enos",
    "jarom",
    "omni",
    "mosiah",
    "alma",
    "helaman",
    "3nephi",
    "4nephi",
    "mormon",
    "ether",
    "moroni",
    "dc",
    "moses",
    "abr"
  ],
  "book_volumes": {
    "titlepage": "bom",
    "testimonies": "bom",
    "1nephi": "bom",
    "2nephi": "bom",
    "jacob": "bom",
    "enos": "bom",
    "jarom": "bom",
    "omni": "bom",
    "mosiah": "bom",
    "alma": "bom",
    "helaman": "bom",
    "3nephi": "bom",
    "4nephi": "bom",
    "mormon": "bom",
    "ether": "bom",
    "moroni": "bom",
    "gen": "ot",
    "ex": "ot",
    "deut": "ot",
    "isa": "ot",
    "jer": "ot",
    "ezek": "ot",
    "matt": "nt",
    "john": "nt",
    "acts": "nt",
    "rev": "nt",
    "dc": "dc",
    "moses": "pogp",
    "abr": "pogp"
  },
  "book_names": {
    "titlepage": {
      "es": "Portada",
      "pt": "Página de Rosto",
      "fr": "Page de titre",
      "it": "Frontespizio",
      "de": "Titelseite",
      "en": "Title Page"
    },
    "testimonies": {
      "es": "Testimonios",
      "pt": "Testemunhos",
      "fr": "Témoignages",
      "it": "Testimonianze",
      "de": "Zeugnisse",
      "en": "Testimonies"
    },
    "1nephi": {
      "es": "1 Nefi",
      "pt": "1 Néfi",
      "fr": "1 Néphi",
      "it": "1 Nefi",
      "de": "1 Nephi",
      "en": "1 Nephi"
    },
    "2nephi": {
      "es": "2 Nefi",
      "pt": "2 Néfi",
      "fr": "2 Néphi",
      "it": "2 Nefi",
      "de": "2 Nephi",
      "en": "2 Nephi"
    },
    "jacob": {
      "es": "Jacob",
      "pt": "Jacó",
      "fr": "Jacob",
      "it": "Giacobbe",
      "de": "Jakob",
      "en": "Jacob"
    },
    "enos": {
      "es": "Enós",
      "pt": "Enos",
      "fr": "Énos",
      "it": "Enos",
      "de": "Enos",
      "en": "Enos"
    },
    "jarom": {
      "es": "Jarom",
      "pt": "Jarom",
      "fr": "Jarom",
      "it": "Girom",
      "de": "Jarom",
      "en": "Jarom"
    },
    "omni": {
      "es": "Omni",
      "pt": "Ômni",
      "fr": "Omni",
      "it": "Omni",
      "de": "Omni",
      "en": "Omni"
    },
    "mosiah": {
      "es": "Mosíah",
      "pt": "Mosias",
      "fr": "Mosiah",
      "it": "Mosia",
      "de": "Mosia",
      "en": "Mosiah"
    },
    "alma": {
      "es": "Alma",
      "pt": "Alma",
      "fr": "Alma",
      "it": "Alma",
      "de": "Alma",
      "en": "Alma"
    },
    "helaman": {
      "es": "Helamán",
      "pt": "Helamã",
      "fr": "Hélaman",
      "it": "Helaman",
      "de": "Helaman",
      "en": "Helaman"
    },
    "3nephi": {
      "es": "3 Nefi",
      "pt": "3 Néfi",
      "fr": "3 Néphi",
      "it": "3 Nefi",
      "de": "3 Nephi",
      "en": "3 Nephi"
    },
    "4nephi": {
      "es": "4 Nefi",
      "pt": "4 Néfi",
      "fr": "4 Néphi",
      "it": "4 Nefi",
      "de": "4 Nephi",
      "en": "4 Nephi"
    },
    "mormon": {
      "es": "Mormón",
      "pt": "Mórmon",
      "fr": "Mormon",
      "it": "Mormon",
      "de": "Mormon",
      "en": "Mormon"
    },
    "ether": {
      "es": "Éter",
      "pt": "Éter",
      "fr": "Éther",
      "it": "Ether",
      "de": "Ether",
      "en": "Ether"
    },
    "moroni": {
      "es": "Moroni",
      "pt": "Morôni",
      "fr": "Moroni",
      "it": "Moroni",
      "de": "Moroni",
      "en": "Moroni"
    },
    "gen": {
      "es": "Génesis",
      "pt": "Gênesis",
      "fr": "Genèse",
      "it": "Genesi",
      "de": "Genesis",
      "en": "Genesis"
    },
    "ex": {
      "es": "Éxodo",
      "pt": "Êxodo",
      "fr": "Exode",
      "it": "Esodo",
      "de": "Exodus",
      "en": "Exodus"
    },
    "deut": {
      "es": "Deuteronomio",
      "pt": "Deuteronômio",
      "fr": "Deutéronome",
      "it": "Deuteronomio",
      "de": "Deuteronomium",
      "en": "Deuteronomy"
    },
    "isa": {
      "es": "Isaías",
      "pt": "Isaías",
      "fr": "Ésaïe",
      "it": "Isaia",
      "de": "Jesaja",
      "en": "Isaiah"
    },
    "jer": {
      "es": "Jeremías",
      "pt": "Jeremias",
      "fr": "Jérémie",
      "it": "Geremia",
      "de": "Jeremia",
      "en": "Jeremiah"
    },
    "ezek": {
      "es": "Ezequiel",
      "pt": "Ezequiel",
      "fr": "Ézéchiel",
      "it": "Ezechiele",
      "de": "Hesekiel",
      "en": "Ezekiel"
    },
    "matt": {
      "es": "Mateo",
      "pt": "Mateus",
      "fr": "Matthieu",
      "it": "Matteo",
      "de": "Matthäus",
      "en": "Matthew"
    },
    "john": {
      "es": "Juan",
      "pt": "João",
      "fr": "Jean",
      "it": "Giovanni",
      "de": "Johannes",
      "en": "John"
    },
    "acts": {
      "es": "Hechos",
      "pt": "Atos",
      "fr": "Actes",
      "it": "Atti",
      "de": "Apostelgeschichte",
      "en": "Acts"
    },
    "rev": {
      "es": "Apocalipsis",
      "pt": "Apocalipse",
      "fr": "Apocalypse",
      "it": "Apocalisse",
      "de": "Offenbarung",
      "en": "Revelation"
    },
    "dc": {
      "es": "Doctrina y Convenios",
      "pt": "Doutrina e Convênios",
      "fr": "Doctrine et Alliances",
      "it": "Dottrina e Alleanze",
      "de": "Lehre und Bündnisse",
      "en": "D&C"
    },
    "moses": {
      "es": "Moisés",
      "pt": "Moisés",
      "fr": "Moïse",
      "it": "Mosè",
      "de": "Mose",
      "en": "Moses"
    },
    "abr": {
      "es": "Abraham",
      "pt": "Abraão",
      "fr": "Abraham",
      "it": "Abrahamo",
      "de": "Abraham",
      "en": "Abraham"
    }
  },
  "chapters": [
    {
      "volume": "ot",
      "book_id": "gen",
      "chapter": 1,
      "path": "data/ot/gen-1.json",
      "titles": {
        "en": "God creates the heavens and the earth, light, sky, land, seas, plants, luminaries, living creatures, and humankind",
        "es": "Dios crea los cielos y la tierra, la luz, el firmamento, los mares, las plantas, las lumbreras, los seres vivos y la humanidad",
        "pt": "Deus cria os céus e a terra, a luz, o firmamento, os mares, as plantas, os luzeiros, os seres vivos e a humanidade",
        "fr": "Dieu crée les cieux et la terre, la lumière, l'étendue, les mers, les plantes, les luminaires, les êtres vivants et l'humanité",
        "it": "Dio crea i cieli e la terra, la luce, il firmamento, i mari, le piante, i luminari, gli esseri viventi e l'umanità",
        "de": "Gott erschafft Himmel und Erde, Licht, Himmelsgewölbe, Meere, Pflanzen, Leuchten, Lebewesen und den Menschen"
      }
    },
    {
      "volume": "bom",
      "book_id": "titlepage",
      "chapter": 1,
      "path": "data/bom/titlepage-1.json",
      "titles": {
        "en": "The Title Page of the Book of Mormon",
        "es": "Portada del Libro de Mormón",
        "pt": "Página de Rosto do Livro de Mórmon",
        "fr": "Page de titre du Livre de Mormon",
        "it": "Frontespizio del Libro di Mormon",
        "de": "Titelseite des Buches Mormon"
      }
    },
    {
      "volume": "bom",
      "book_id": "testimonies",
      "chapter": 1,
      "path": "data/bom/testimonies-1.json",
      "titles": {
        "en": "The Testimony of Three Witnesses",
        "es": "El Testimonio de Tres Testigos",
        "pt": "O Testemunho de Três Testemunhas",
        "fr": "Le Témoignage de Trois Témoins",
        "it": "La Testimonianza di Tre Testimoni",
        "de": "Das Zeugnis von Drei Zeugen"
      }
    },
    {
      "volume": "bom",
      "book_id": "testimonies",
      "chapter": 2,
      "path": "data/bom/testimonies-2.json",
      "titles": {
        "en": "The Testimony of Eight Witnesses",
        "es": "El Testimonio de Ocho Testigos",
        "pt": "O Testemunho de Oito Testemunhas",
        "fr": "Le Témoignage de Huit Témoins",
        "it": "La Testimonianza di Otto Testimoni",
        "de": "Das Zeugnis von Acht Zeugen"
      }
    },
    {
      "volume": "bom",
      "book_id": "1nephi",
      "chapter": 0,
      "path": "data/bom/1nephi-0.json",
      "titles": {
        "en": "The First Book of Nephi — His Reign and Ministry",
        "es": "El Primer Libro de Nefi — Prefacio",
        "pt": "O Primeiro Livro de Néfi — Prefácio",
        "fr": "Le Premier Livre de Néphi — Préface",
        "it": "Il Primo Libro di Nefi — Prefazione",
        "de": "Das Erste Buch Nephi — Vorwort"
      }
    },
    {
      "volume": "bom",
      "book_id": "1nephi",
      "chapter": 1,
      "path": "data/bom/1nephi-1.json",
      "titles": {
        "en": "Nephi begins the record of his people; Lehi's vision of the pillar of fire and the book of prophecy",
        "es": "Nefi comienza el relato de su pueblo; la visión de Lehi de la columna de fuego y el libro profético",
        "pt": "Néfi inicia o registro de seu povo; a visão de Leí da coluna de fogo e do livro profético",
        "fr": "Néphi commence les annales de son peuple ; la vision de Léhi de la colonne de feu et du livre prophétique",
        "it": "Nefi inizia la storia del suo popolo; la visione di Lehi della colonna di fuoco e del libro profetico",
        "de": "Nephi beginnt den Bericht seines Volkes; Lehis Vision der Feuersäule und des prophetischen Buches"
      }
    },
    {
      "volume": "bom",
      "book_id": "1nephi",
      "chapter": 2,
      "path": "data/bom/1nephi-2.json",
      "titles": {
        "en": "Lehi takes his family into the wilderness by the Red Sea; Laman and Lemuel murmur; Nephi seeks the Lord",
        "es": "Lehi lleva a su familia al desierto junto al Mar Rojo; Lamán y Lemuel murmuran; Nefi busca al Señor",
        "pt": "Leí leva sua família ao deserto junto ao Mar Vermelho; Lamã e Lemuel murmuram; Néfi busca o Senhor",
        "fr": "Léhi emmène sa famille dans le désert près de la mer Rouge ; Laman et Lémuel murmurent ; Néphi cherche le Seigneur",
        "it": "Lehi conduce la sua famiglia nel deserto presso il Mar Rosso; Laman e Lemuele mormorano; Nefi cerca il Signore",
        "de": "Lehi führt seine Familie in die Wildnis am Roten Meer; Laman und Lemuel murren; Nephi sucht den Herrn"
      }
    },
    {
      "volume": "bom",
      "book_id": "1nephi",
      "chapter": 3,
      "path": "data/bom/1nephi-3.json",
      "titles": {
        "en": "The sons of Lehi return to Jerusalem for the plates of brass",
        "es": "Los hijos de Lehi regresan a Jerusalén por las planchas de bronce",
        "pt": "Os filhos de Leí retornam a Jerusalém em busca das placas de latão",
        "fr": "Les fils de Léhi retournent à Jérusalem chercher les plaques d'airain",
        "it": "I figli di Lehi tornano a Gerusalemme per le tavole di ottone",
        "de": "Die Söhne Lehis kehren nach Jerusalem zurück, um die Messingplatten zu holen"
      }
    },
    {
      "volume": "bom",
      "book_id": "1nephi",
      "chapter": 4,
      "path": "data/bom/1nephi-4.json",
      "titles": {
        "en": "Nephi slays Laban, obtains the plates of brass, and brings Zoram into the wilderness",
        "es": "Nefi da muerte a Labán, obtiene las planchas de bronce y lleva a Zoram al desierto",
        "pt": "Néfi mata Labão, obtém as placas de latão e leva Zoram ao deserto",
        "fr": "Néphi tue Laban, obtient les plaques d'airain et emmène Zoram au désert",
        "it": "Nefi uccide Labano, ottiene le tavole di ottone e conduce Zoram nel deserto",
        "de": "Nephi tötet Laban, erlangt die Messingplatten und führt Zoram in die Wildnis"
      }
    },
    {
      "volume": "bom",
      "book_id": "1nephi",
      "chapter": 5,
      "path": "data/bom/1nephi-5.json",
      "titles": {
        "en": "Sariah complains against Lehi; both rejoice upon the return of their sons; the plates of brass are searched",
        "es": "Saríah se queja contra Lehi; ambos se regocijan por el regreso de sus hijos; se escudriñan las planchas de bronce",
        "pt": "Saria queixa-se contra Leí; ambos alegram-se com o retorno dos filhos; as placas de latão são examinadas",
        "fr": "Sariah se plaint de Léhi ; tous deux se réjouissent du retour de leurs fils ; les plaques d'airain sont examinées",
        "it": "Saria si lamenta con Lehi; entrambi gioiscono al ritorno dei figli; le tavole di ottone sono scrutate",
        "de": "Saria beklagt sich über Lehi; beide freuen sich über die Rückkehr der Söhne; die Messingplatten werden erforscht"
      }
    },
    {
      "volume": "bom",
      "book_id": "1nephi",
      "chapter": 6,
      "path": "data/bom/1nephi-6.json",
      "titles": {
        "en": "Nephi explains why he omits Lehi's genealogy and writes only the things of God to persuade men to be saved",
        "es": "Nefi explica por qué omite la genealogía de Lehi y escribe solo las cosas de Dios para persuadir a los hombres a salvarse",
        "pt": "Néfi explica por que omite a genealogia de Leí e escreve somente as coisas de Deus para persuadir os homens a serem salvos",
        "fr": "Néphi explique pourquoi il omet la généalogie de Léhi et n'écrit que les choses de Dieu afin de persuader les hommes d'être sauvés",
        "it": "Nefi spiega perché omette la genealogia di Lehi e scrive soltanto le cose di Dio per persuadere gli uomini a essere salvati",
        "de": "Nephi erklärt, warum er Lehis Stammbaum auslässt und nur die Dinge Gottes schreibt, um die Menschen zur Errettung zu bewegen"
      }
    },
    {
      "volume": "bom",
      "book_id": "1nephi",
      "chapter": 7,
      "path": "data/bom/1nephi-7.json",
      "titles": {
        "en": "Ishmael's family joins Lehi's camp; rebellion in the wilderness; Nephi is bound and freed",
        "es": "La familia de Ismael se une al campamento de Lehi; rebelión en el desierto; Nefi es atado y liberado",
        "pt": "A família de Ismael junta-se ao acampamento de Leí; rebelião no deserto; Néfi é amarrado e liberto",
        "fr": "La famille d'Ismaël rejoint le camp de Léhi ; rébellion au désert ; Néphi est lié et délivré",
        "it": "La famiglia di Ismael si unisce all'accampamento di Lehi; ribellione nel deserto; Nefi è legato e liberato",
        "de": "Ismaels Familie schließt sich Lehis Lager an; Aufruhr in der Wildnis; Nephi wird gefesselt und befreit"
      }
    },
    {
      "volume": "bom",
      "book_id": "1nephi",
      "chapter": 8,
      "path": "data/bom/1nephi-8.json",
      "titles": {
        "en": "Lehi's vision of the tree of life, the rod of iron, the mist of darkness, and the great and spacious building",
        "es": "Visión de Lehi del árbol de la vida, la barra de hierro, el vapor de tinieblas y el edificio grande y espacioso",
        "pt": "Visão de Leí da árvore da vida, a barra de ferro, a névoa de escuridão e o edifício grande e espaçoso",
        "fr": "Vision de Léhi de l'arbre de vie, de la barre de fer, de la nuée de ténèbres et du grand et spacieux édifice",
        "it": "Visione di Lehi dell'albero della vita, della verga di ferro, della nebbia di tenebre e del grande e spazioso edificio",
        "de": "Lehis Vision vom Baum des Lebens, der Eisenstange, der Finsterniswolke und dem großen und geräumigen Gebäude"
      }
    },
    {
      "volume": "bom",
      "book_id": "1nephi",
      "chapter": 9,
      "path": "data/bom/1nephi-9.json",
      "titles": {
        "en": "Nephi makes two sets of records; the plates of Nephi are called the other plates",
        "es": "Nefi hace dos conjuntos de anales; las planchas de Nefi se llaman las outras planchas",
        "pt": "Néfi faz dois conjuntos de registros; as placas de Néfi são chamadas as outras placas",
        "fr": "Néphi fait deux séries d'annales ; les plaques de Néphi sont appelées les autres plaques",
        "it": "Nefi prepara due serie di annali; le tavole di Nefi sono dette le altre tavole",
        "de": "Nephi fertigt zwei Aufzeichnungen an; die Platten Nephis werden die anderen Platten genannt"
      }
    },
    {
      "volume": "bom",
      "book_id": "1nephi",
      "chapter": 10,
      "path": "data/bom/1nephi-10.json",
      "titles": {
        "en": "Lehi prophesies of the Jews' captivity and return, the Messiah, John the Baptist, the scattering and gathering of Israel",
        "es": "Lehi profetiza el cautiverio y retorno de los judíos, el Mesías, Juan el Bautista y la dispersión y recogimiento de Israel",
        "pt": "Leí profetiza o cativeiro e retorno dos judeus, o Messias, João Batista e a dispersão e coligação de Israel",
        "fr": "Léhi prophétise la captivité et le retour des Juifs, le Messie, Jean-Baptiste et la dispersion et le rassemblement d'Israël",
        "it": "Lehi profetizza la cattività e il ritorno dei Giudei, il Messia, Giovanni Battista e la dispersione e il raduno di Israele",
        "de": "Lehi prophezeit Gefangenschaft und Rückkehr der Juden, den Messias, Johannes den Täufer sowie Zerstreuung und Sammlung Israels"
      }
    }
  ],
  "release_notes": []
};

export const FALLBACK_STUDY_META = {
  "concordance_index": []
};

export const FALLBACK_CHAPTERS = {
  "1nephi-6": {
  "book_id": "1nephi",
  "chapter": 6,
  "titles": {
    "en": "Nephi explains why he omits Lehi's genealogy and writes only the things of God to persuade men to be saved",
    "es": "Nefi explica por qué omite la genealogía de Lehi y escribe solo las cosas de Dios para persuadir a los hombres a salvarse",
    "pt": "Néfi explica por que omite a genealogia de Leí e escreve somente as coisas de Deus para persuadir os homens a serem salvos",
    "fr": "Néphi explique pourquoi il omet la généalogie de Léhi et n'écrit que les choses de Dieu afin de persuader les hommes d'être sauvés",
    "it": "Nefi spiega perché omette la genealogia di Lehi e scrive soltanto le cose di Dio per persuadere gli uomini a essere salvati",
    "de": "Nephi erklärt, warum er Lehis Stammbaum auslässt und nur die Dinge Gottes schreibt, um die Menschen zur Errettung zu bewegen"
  },
  "verses": [
    {
      "v": 1,
      "en": "And now I, Nephi, do not give the genealogy of my fathers in this part of my record; neither at any time shall I give it after upon these plates which I am writing; for it is given in the record which has been kept by my father; wherefore, I do not write it in this work.",
      "refs": [
        "1nephi-1:16",
        "1nephi-1:17",
        "1nephi-5:14"
      ],
      "inlineRefs": [
        {
          "en": "genealogy of my fathers",
          "enDyn": "family genealogy",
          "es": {
            "lit": "genealogía de mis padres",
            "dyn": "genealogía de mis antepasados"
          },
          "pt": {
            "lit": "genealogia de meus pais",
            "dyn": "genealogia dos meus antepassados"
          },
          "fr": {
            "lit": "généalogie de mes pères",
            "dyn": "généalogie de mes ancêtres"
          },
          "it": {
            "lit": "genealogia dei miei padri",
            "dyn": "genealogia dei miei antenati"
          },
          "de": {
            "lit": "Stammbaum meiner Väter",
            "dyn": "Stammbaum meiner Vorfahren"
          },
          "refs": [
            "1nephi-5:14"
          ]
        },
        {
          "en": "record which has been kept by my father",
          "enDyn": "history my father kept",
          "es": {
            "lit": "historia que ha llevado mi padre",
            "dyn": "registro que llevó mi padre"
          },
          "pt": {
            "lit": "registro que foi mantido por meu pai",
            "dyn": "registro que meu pai manteve"
          },
          "fr": {
            "lit": "annales qui ont été tenues par mon père",
            "dyn": "annales que mon père a tenues"
          },
          "it": {
            "lit": "storia che è stata tenuta da mio padre",
            "dyn": "registro tenuto da mio padre"
          },
          "de": {
            "lit": "Aufzeichnung, die von meinem Vater geführt worden ist",
            "dyn": "Aufzeichnungen, die mein Vater geführt hat"
          },
          "refs": [
            "1nephi-1:16",
            "1nephi-1:17"
          ]
        }
      ],
      "translations": {
        "en": {
          "dyn": "Now I, Nephi, am not going to include my family genealogy in this part of my record, nor will I ever add it later on the plates I am writing. It is already recorded in the history my father kept, so I will not repeat it in this work.",
          "note": "Editorial transition distinguishing Lehi's fuller historical record (large plates tradition) from Nephi's sacred focus on the small plates."
        },
        "es": {
          "lit": "Y ahora bien, yo, Nefi, no doy la genealogía de mis padres en esta parte de mis anales, ni la daré en ningún tiempo después sobre estas planchas que estoy escribiendo; porque se da en la historia que ha llevado mi padre; por tanto, no la escribo en esta obra.",
          "dyn": "Ahora bien, yo, Nefi, no voy a incluir la genealogía de mis antepasados en esta parte de mi registro, ni la añadiré más adelante en estas planchas que estoy escribiendo; como ya figura en el registro que llevó mi padre, no la repito en esta obra.",
          "note": "Transición editorial que distingue el registro histórico extenso de Lehi del enfoque estrictamente sagrado de las planchas menores de Nefi."
        },
        "pt": {
          "lit": "E agora eu, Néfi, não dou a genealogia de meus pais nesta parte de meu registro; nem em tempo algum a darei depois sobre estas placas que estou escrevendo; pois ela é dada no registro que foi mantido por meu pai; portanto, não a escrevo nesta obra.",
          "dyn": "Agora eu, Néfi, não incluo a genealogia dos meus antepassados nesta parte do meu registro, nem a acrescentarei depois nestas placas que estou escrevendo; como ela já consta no registro que meu pai manteve, não a repito nesta obra.",
          "note": "Transição editorial que separa o relato histórico amplo de Leí do propósito sagrado das placas menores de Néfi."
        },
        "fr": {
          "lit": "Et maintenant, moi, Néphi, je ne donne pas la généalogie de mes pères dans cette partie de mes annales ; je ne la donnerai non plus jamais par la suite sur ces plaques que j'écris ; car elle est donnée dans les annales qui ont été tenues par mon père ; c'est pourquoi je ne l'écris pas dans cet ouvrage.",
          "dyn": "Or moi, Néphi, je ne donne pas la généalogie de mes ancêtres dans cette partie de mes annales, et je ne l'ajouterai pas non plus par la suite sur les plaques que je grave ; puisqu'elle figure déjà dans les annales que mon père a tenues, je ne la reprends pas dans cet ouvrage.",
          "note": "Transition éditoriale distinguant les annales historiques complètes de Léhi de la vocation sacrée des petites plaques de Néphi."
        },
        "it": {
          "lit": "E ora io, Nefi, non do la genealogia dei miei padri in questa parte dei miei annali; né in alcun tempo la darò in seguito su queste tavole che sto scrivendo; poiché essa è data nella storia che è stata tenuta da mio padre; pertanto, non la scrivo in quest'opera.",
          "dyn": "Ora io, Nefi, non riporto la genealogia dei miei antenati in questa parte dei miei annali, né la inserirò mai in seguito su queste tavole che sto incidendo; poiché è già presente nel registro tenuto da mio padre, non la riscrivo in quest'opera.",
          "note": "Passaggio editoriale che distingue gli annali storici più ampi di Lehi dallo scopo sacro delle piccole tavole di Nefi."
        },
        "de": {
          "lit": "Und nun gebe ich, Nephi, den Stammbaum meiner Väter in diesem Teil meines Berichtes nicht an; noch werde ich ihn zu irgendeiner Zeit später auf diesen Platten angeben, die ich schreibe; denn er ist in der Aufzeichnung angegeben, die von meinem Vater geführt worden ist; darum schreibe ich ihn nicht in diesem Werk.",
          "dyn": "Nun führe ich, Nephi, den Stammbaum meiner Vorfahren in diesem Teil meines Berichts nicht an und werde ihn auch später niemals auf diese Platten schreiben; da er bereits in den Aufzeichnungen steht, die mein Vater geführt hat, nehme ich ihn nicht in dieses Werk auf.",
          "note": "Redaktioneller Übergang, der Lehis ausführliche Geschichtsaufzeichnung von Nephis heiligem Fokus auf den kleinen Platten abgrenzt."
        }
      }
    },
    {
      "v": 2,
      "en": "For it sufficeth me to say that we are descendants of Joseph.",
      "breakAfter": true,
      "refs": [
        "1nephi-5:14",
        "1nephi-5:16"
      ],
      "inlineRefs": [
        {
          "en": "descendants of Joseph",
          "enDyn": "descendants of Joseph",
          "es": {
            "lit": "descendientes de José",
            "dyn": "descendientes de José"
          },
          "pt": {
            "lit": "descendentes de José",
            "dyn": "descendentes de José"
          },
          "fr": {
            "lit": "descendants de Joseph",
            "dyn": "descendants de Joseph"
          },
          "it": {
            "lit": "discendenti di Giuseppe",
            "dyn": "discendenti di Giuseppe"
          },
          "de": {
            "lit": "Nachkommen Josefs",
            "dyn": "Nachkommen Josefs"
          },
          "refs": [
            "1nephi-5:14",
            "1nephi-5:16"
          ]
        }
      ],
      "translations": {
        "en": {
          "dyn": "It is enough for me simply to state that we are descendants of Joseph.",
          "note": "Links back to Lehi's discovery on the brass plates (1 Nephi 5:14) establishing his lineage through Joseph of Egypt."
        },
        "es": {
          "lit": "Porque me basta decir que somos descendientes de José.",
          "dyn": "Me basta con dejar constancia de que somos descendientes de José.",
          "note": "Enlaza con el hallazgo de Lehi en las planchas de bronce (1 Nefi 5:14) sobre su linaje proveniente de José de Egipto."
        },
        "pt": {
          "lit": "Pois basta-me dizer que somos descendentes de José.",
          "dyn": "Basta-me afirmar que somos descendentes de José.",
          "note": "Retoma a descoberta de Leí nas placas de latão (1 Néfi 5:14) sobre sua linhagem por meio de José do Egito."
        },
        "fr": {
          "lit": "Car il me suffit de dire que nous sommes descendants de Joseph.",
          "dyn": "Il me suffit simplement de préciser que nous sommes descendants de Joseph.",
          "note": "Renvoie à la découverte de Léhi sur les plaques d'airain (1 Néphi 5:14) établissant sa lignée par Joseph d'Égypte."
        },
        "it": {
          "lit": "Poiché mi basta dire che siamo discendenti di Giuseppe.",
          "dyn": "Mi basta affermare che siamo discendenti di Giuseppe.",
          "note": "Richiama la scoperta di Lehi sulle tavole di bronzo (1 Nefi 5:14) che attesta la sua discendenza da Giuseppe d'Egitto."
        },
        "de": {
          "lit": "Denn es genügt mir zu sagen, dass wir Nachkommen Josefs sind.",
          "dyn": "Es genügt mir völlig festzuhalten, dass wir Nachkommen Josefs sind.",
          "note": "Knüpft an Lehis Entdeckung auf den Messingplatten (1 Nephi 5:14) über seine Abstammung von Josef aus Ägypten an."
        }
      }
    },
    {
      "v": 3,
      "en": "And it mattereth not to me that I am particular to give a full account of all the things of my father, for they cannot be written upon these plates, for I desire the room that I may write of the things of God.",
      "refs": [
        "1nephi-1:16",
        "1nephi-6:5"
      ],
      "inlineRefs": [
        {
          "en": "things of God",
          "enDyn": "things of God",
          "es": {
            "lit": "cosas de Dios",
            "dyn": "cosas de Dios"
          },
          "pt": {
            "lit": "coisas de Deus",
            "dyn": "coisas de Deus"
          },
          "fr": {
            "lit": "choses de Dieu",
            "dyn": "choses de Dieu"
          },
          "it": {
            "lit": "cose di Dio",
            "dyn": "cose di Dio"
          },
          "de": {
            "lit": "Dinge Gottes",
            "dyn": "Dinge Gottes"
          },
          "refs": [
            "1nephi-6:5"
          ]
        }
      ],
      "translations": {
        "en": {
          "dyn": "It does not matter to me to give a detailed account of everything about my father—those details cannot all fit on these plates anyway, because I want to save the space to write about the things of God."
        },
        "es": {
          "lit": "Y no me importa ser minucioso en dar una relación completa de todas las cosas de mi padre, porque no pueden escribirse sobre estas planchas, pues deseo el espacio para poder escribir de las cosas de Dios.",
          "dyn": "Tampoco me preocupa detallar por completo todos los asuntos de mi padre; además, no cabrían en estas planchas, y quiero reservar el espacio para escribir sobre las cosas de Dios."
        },
        "pt": {
          "lit": "E não me importa ser minucioso em dar um relato completo de todas as coisas de meu pai, pois não podem ser escritas sobre estas placas, porque desejo o espaço para poder escrever das coisas de Deus.",
          "dyn": "Também não me preocupa relatar em minúcias todos os assuntos de meu pai, pois nem caberiam nestas placas; quero guardar o espaço para escrever sobre as coisas de Deus."
        },
        "fr": {
          "lit": "Et il ne m'importe pas d'être minutieux pour donner un récit complet de toutes les choses de mon père, car elles ne peuvent pas être écrites sur ces plaques, car je désire la place afin de pouvoir écrire des choses de Dieu.",
          "dyn": "Il ne m'importe pas non plus de relater en détail tout ce qui concerne mon père : tout cela ne pourrait pas tenir sur ces plaques, et je veux garder la place pour écrire sur les choses de Dieu."
        },
        "it": {
          "lit": "E non m'importa essere minuzioso nel dare un resoconto completo di tutte le cose di mio padre, poiché non possono essere scritte su queste tavole, perché desidero lo spazio per poter scrivere delle cose di Dio.",
          "dyn": "Non mi interessa nemmeno esporre nei minimi dettagli tutte le vicende di mio padre: non potrebbero comunque entrare su queste tavole, e desidero riservare lo spazio per scrivere delle cose di Dio."
        },
        "de": {
          "lit": "Und es liegt mir nichts daran, genau zu sein und einen vollständigen Bericht über alle Dinge meines Vaters zu geben, denn sie können nicht auf diese Platten geschrieben werden, denn ich wünsche den Platz, damit ich von den Dingen Gottes schreiben kann.",
          "dyn": "Es liegt mir auch nichts daran, alles über meinen Vater bis ins Einzelne aufzuschreiben — das alles hätte auf diesen Platten ohnehin keinen Platz, und ich möchte den Raum freihalten, um über die Dinge Gottes zu schreiben."
        }
      }
    },
    {
      "v": 4,
      "en": "For the fulness of mine intent is that I may persuade men to come unto the God of Abraham, and the God of Isaac, and the God of Jacob, and be saved.",
      "breakAfter": true,
      "refs": [
        "titlepage-1:2",
        "1nephi-1:20"
      ],
      "inlineRefs": [
        {
          "en": "persuade men to come unto the God of Abraham, and the God of Isaac, and the God of Jacob, and be saved",
          "enDyn": "persuade people to come to the God of Abraham, the God of Isaac, and the God of Jacob, and be saved",
          "es": {
            "lit": "persuadir a los hombres a que vengan al Dios de Abraham, y al Dios de Isaac, y al Dios de Jacob, y sean salvos",
            "dyn": "persuadir a las personas a que acudan al Dios de Abraham, al Dios de Isaac y al Dios de Jacob, y sean salvas"
          },
          "pt": {
            "lit": "persuadir os homens a virem ao Deus de Abraão, e ao Deus de Isaque, e ao Deus de Jacó, e serem salvos",
            "dyn": "persuadir as pessoas a virem ao Deus de Abraão, ao Deus de Isaque e ao Deus de Jacó, e serem salvas"
          },
          "fr": {
            "lit": "persuader les hommes de venir au Dieu d'Abraham, et au Dieu d'Isaac, et au Dieu de Jacob, et d'être sauvés",
            "dyn": "persuader les hommes de venir au Dieu d'Abraham, au Dieu d'Isaac et au Dieu d'Jacob, et d'être sauvés"
          },
          "it": {
            "lit": "persuadere gli uomini a venire al Dio di Abrahamo, e al Dio di Isacco, e al Dio di Giacobbe, ed essere salvati",
            "dyn": "persuadere le persone a venire al Dio di Abramo, al Dio di Isacco e al Dio di Giacobbe, ed essere salvate"
          },
          "de": {
            "lit": "die Menschen zu bewegen, zum Gott Abrahams und zum Gott Isaaks und zum Gott Jakobs zu kommen und errettet zu werden",
            "dyn": "die Menschen zu bewegen, zum Gott Abrahams, zum Gott Isaaks und zum Gott Jakobs zu kommen und errettet zu werden"
          },
          "refs": [
            "titlepage-1:2",
            "1nephi-1:20"
          ]
        }
      ],
      "translations": {
        "en": {
          "dyn": "My entire purpose is to persuade people to come to the God of Abraham, the God of Isaac, and the God of Jacob, and be saved.",
          "note": "Core mission statement of Nephi's record, invoking the covenant title 'God of Abraham, Isaac, and Jacob' (cf. Exodus 3:6, 15)."
        },
        "es": {
          "lit": "Porque la plenitud de mi intención es que pueda persuadir a los hombres a que vengan al Dios de Abraham, y al Dios de Isaac, y al Dios de Jacob, y sean salvos.",
          "dyn": "Pues todo mi propósito es persuadir a las personas a que acudan al Dios de Abraham, al Dios de Isaac y al Dios de Jacob, y sean salvas.",
          "note": "Declaración central del propósito de Nefi, invocando el título del convenio «Dios de Abraham, de Isaac y de Jacob» (cf. Éxodo 3:6, 15)."
        },
        "pt": {
          "lit": "Pois a plenitude de minha intenção é que eu possa persuadir os homens a virem ao Deus de Abraão, e ao Deus de Isaque, e ao Deus de Jacó, e serem salvos.",
          "dyn": "Pois todo o meu propósito é persuadir as pessoas a virem ao Deus de Abraão, ao Deus de Isaque e ao Deus de Jacó, e serem salvos.",
          "note": "Declaração central do propósito de Néfi, invocando o título do convênio «Deus de Abraão, de Isaque e de Jacó» (cf. Êxodo 3:6, 15)."
        },
        "fr": {
          "lit": "Car la plénitude de mon intention est que je puisse persuader les hommes de venir au Dieu d'Abraham, et au Dieu d'Isaac, et au Dieu de Jacob, et d'être sauvés.",
          "dyn": "Car toute mon intention est de persuader les hommes de venir au Dieu d'Abraham, au Dieu d'Isaac et au Dieu d'Jacob, et d'être sauvés.",
          "note": "Déclaration centrale du dessein de Néphi, invoquant le titre de l'alliance « Dieu d'Abraham, d'Isaac et de Jacob » (cf. Exode 3:6, 15)."
        },
        "it": {
          "lit": "Poiché la pienezza del mio intento è che io possa persuadere gli uomini a venire al Dio di Abrahamo, e al Dio di Isacco, e al Dio di Giacobbe, ed essere salvati.",
          "dyn": "Infatti tutto il mio intento è persuadere le persone a venire al Dio di Abramo, al Dio di Isacco e al Dio di Giacobbe, ed essere salvate.",
          "note": "Dichiarazione centrale dello scopo di Nefi, che richiama il titolo dell'alleanza «Dio di Abramo, di Isacco e di Giacobbe» (cfr. Esodo 3:6, 15)."
        },
        "de": {
          "lit": "Denn die Fülle meiner Absicht ist, dass ich die Menschen bewegen kann, zum Gott Abrahams und zum Gott Isaaks und zum Gott Jakobs zu kommen und errettet zu werden.",
          "dyn": "Denn meine ganze Absicht besteht darin, die Menschen zu bewegen, zum Gott Abrahams, zum Gott Isaaks und zum Gott Jakobs zu kommen und errettet zu werden.",
          "note": "Kernaussage von Nephis Absicht unter Berufung auf den Bundestitel »Gott Abrahams, Isaaks und Jakobs« (vgl. Exodus 3:6, 15)."
        }
      }
    },
    {
      "v": 5,
      "en": "Wherefore, the things which are pleasing unto the world I do not write, but the things which are pleasing unto God and unto those who are not of the world.",
      "refs": [
        "1nephi-6:3",
        "1nephi-6:6"
      ],
      "inlineRefs": [
        {
          "en": "pleasing unto God",
          "enDyn": "pleasing to God",
          "es": {
            "lit": "agradables a Dios",
            "dyn": "agradan a Dios"
          },
          "pt": {
            "lit": "agradáveis a Deus",
            "dyn": "agradam a Deus"
          },
          "fr": {
            "lit": "agréables à Dieu",
            "dyn": "plaisent à Dieu"
          },
          "it": {
            "lit": "gradite a Dio",
            "dyn": "piacciono a Dio"
          },
          "de": {
            "lit": "Gott wohlgefällig",
            "dyn": "Gott gefallen"
          },
          "refs": [
            "1nephi-6:3",
            "1nephi-6:6"
          ]
        }
      ],
      "translations": {
        "en": {
          "dyn": "Therefore, I do not write the things that please the world; instead, I write the things that please God and those who do not belong to the world."
        },
        "es": {
          "lit": "Por tanto, las cosas que son agradables al mundo no las escribo, sino las cosas que son agradables a Dios y a los que no son del mundo.",
          "dyn": "Por eso no escribo lo que le agrada al mundo, sino lo que agrada a Dios y a quienes no pertenecen al mundo."
        },
        "pt": {
          "lit": "Portanto, as coisas que são agradáveis ao mundo não as escrevo, mas as coisas que são agradáveis a Deus e aos que não são do mundo.",
          "dyn": "Por isso não escrevo o que agrada ao mundo, mas sim o que agrada a Deus e àqueles que não são do mundo."
        },
        "fr": {
          "lit": "C'est pourquoi, les choses qui sont agréables au monde, je ne les écris pas, mais les choses qui sont agréables à Dieu et à ceux qui ne sont pas du monde.",
          "dyn": "C'est pourquoi je n'écris pas ce qui plaît au monde, mais ce qui plaît à Dieu et à ceux qui n'appartiennent pas au monde."
        },
        "it": {
          "lit": "Pertanto, le cose che sono gradite al mondo non le scrivo, ma le cose che sono gradite a Dio e a coloro che non sono del mondo.",
          "dyn": "Perciò non scrivo ciò che piace al mondo, ma ciò che piace a Dio e a coloro che non appartengono al mondo."
        },
        "de": {
          "lit": "Darum schreibe ich nicht die Dinge, die der Welt wohlgefällig sind, sondern die Dinge, die Gott wohlgefällig sind und denen, die nicht von der Welt sind.",
          "dyn": "Darum schreibe ich nicht auf, was der Welt gefällt, sondern das, was Gott gefällt und denen, die nicht zur Welt gehören."
        }
      }
    },
    {
      "v": 6,
      "en": "Wherefore, I shall give commandment unto my seed, that they shall not occupy these plates with things which are not of worth unto the children of men.",
      "breakAfter": true,
      "refs": [
        "1nephi-6:5"
      ],
      "inlineRefs": [
        {
          "en": "of worth unto the children of men",
          "enDyn": "of true worth to humanity",
          "es": {
            "lit": "de valor para los hijos de los hombres",
            "dyn": "de verdadero valor para la humanidad"
          },
          "pt": {
            "lit": "de valor para os filhos dos homens",
            "dyn": "de verdadeiro valor para a humanidade"
          },
          "fr": {
            "lit": "de valeur pour les enfants des hommes",
            "dyn": "d'une réelle valeur pour l'humanité"
          },
          "it": {
            "lit": "di valore per i figli degli uomini",
            "dyn": "di vero valore per l'umanità"
          },
          "de": {
            "lit": "von Wert für die Menschenkinder",
            "dyn": "von wahrem Wert für die Menschen"
          },
          "refs": [
            "1nephi-6:5"
          ]
        }
      ],
      "translations": {
        "en": {
          "dyn": "So I will command my descendants not to fill these plates with anything that lacks true worth to humanity."
        },
        "es": {
          "lit": "Por tanto, daré mandamiento a mi posteridad de que no ocupen estas planchas con cosas que no sean de valor para los hijos de los hombres.",
          "dyn": "Por ello daré mandato a mis descendientes de que no llenen estas planchas con cosas que no tengan verdadero valor para la humanidad."
        },
        "pt": {
          "lit": "Portanto, darei mandamento à minha posteridade de que não ocupem estas placas com coisas que não sejam de valor para os filhos dos homens.",
          "dyn": "Por isso ordenarei aos meus descendentes que não preencham estas placas com coisas que não tenham verdadeiro valor para a humanidade."
        },
        "fr": {
          "lit": "C'est pourquoi je donnerai commandement à ma postérité de ne pas occuper ces plaques avec des choses qui ne sont pas de valeur pour les enfants des hommes.",
          "dyn": "C'est pourquoi j'ordonnerai à ma postérité de ne pas remplir ces plaques de choses qui ne sont pas d'une réelle valeur pour l'humanité."
        },
        "it": {
          "lit": "Pertanto, darò comandamento alla mia posterità che non occupino queste tavole con cose che non siano di valore per i figli degli uomini.",
          "dyn": "Perciò comanderò ai miei discendenti di non riempire queste tavole con cose che non siano di vero valore per l'umanità."
        },
        "de": {
          "lit": "Darum werde ich meinen Nachkommen gebieten, dass sie diese Platten nicht mit Dingen füllen, die nicht von Wert für die Menschenkinder sind.",
          "dyn": "Darum werde ich meinen Nachkommen gebieten, diese Platten nicht mit Dingen zu füllen, die für die Menschen nicht von wahrem Wert sind."
        }
      }
    }
  ]
}
};
