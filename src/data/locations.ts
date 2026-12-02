import type {
  EraName,
  EvidenceLevel,
  GlobalEraEntry,
  LocationEntry,
  LocationId,
  PhotoEntry,
  SourceEntry,
} from '../types/history';

export const GLOBAL_TIMELINE_ERAS: GlobalEraEntry[] = [
  {
    id: 'Sangam',
    name: 'Sangam',
    years: 'c. 6th C. BCE – 3rd C. CE',
    tamilName: 'சங்க காலம்',
    color: '#D6AD60',
    overview:
      'Classical Tamil urban and maritime horizon documented by Tamil-Brahmi (Tamili) potsherds, burnt-brick settlements along the Vaigai and Kaveri basins, and Indian Ocean trade links with the Mediterranean and Southeast Asia.',
    majorDynasties: [
      'Early Cholas (Uraiyur & Kaveripoompattinam)',
      'Early Pandyas (Korkai & Madurai)',
      'Cheras (Karur & Muziris)',
    ],
    architecturalSignature:
      'Kiln-fired brick foundations, shell-lime mortar, covered terracotta drainage channels, stacked ring-wells, and timber-pillared halls with clay-tile roofs (preceding stone structural temples).',
    keyDevelopments: [
      'Urban burnt-brick architecture and Tamili script attested at Keeladi (radiocarbon-dated back to c. 6th century BCE)',
      'Brick I-shaped maritime wharf built at Kilaiyur (Poompuhar) at the Kaveri estuary',
      'Sangam anthologies (Pattinappalai, Silappathikaram, Maduraikkanchi) describe port cities and dual urban quarters',
    ],
    developments: [
      {
        text: 'Urban burnt-brick dwellings, covered terracotta drains, and Tamili-inscribed Black-and-Red Ware attested at Keeladi (AMS radiocarbon-dated c. 6th C. BCE – 1st C. CE).',
        evidence: 'documented',
        basis: 'ASI & Tamil Nadu State Department of Archaeology Keeladi Reports',
      },
      {
        text: 'I-shaped kiln-fired brick harbour wharf with wooden mooring posts constructed at Kilaiyur (Poompuhar), dated to c. 3rd century BCE.',
        evidence: 'documented',
        basis: 'ASI Kaveripattinam Excavations & Radiocarbon Chronology',
      },
      {
        text: 'Dual commercial quarters (Maruvurpakkam & Pattinapakkam) and coastal beacon towers described in Sangam literature, with exact urban street footprints reconstructed rather than fully excavated.',
        evidence: 'estimated',
        basis: 'Pattinappalai & Silappathikaram literary correlation',
      },
    ],
    sources: [
      {
        title: 'Tamil Nadu State Department of Archaeology — Keeladi Excavation Report',
        url: 'https://www.tnarch.gov.in/',
      },
      {
        title: 'Archaeological Survey of India — Kaveripattinam Excavations',
        url: 'https://asi.nic.in/',
      },
    ],
  },
  {
    id: 'Pallava',
    name: 'Pallava',
    years: 'c. 6th – 9th C. CE',
    tamilName: 'பல்லவ காலம்',
    color: '#5B9BD5',
    overview:
      'Formative stone-architecture dynasty centered at Kanchipuram with its royal port at Mamallapuram (Mahabalipuram), pioneering the transition from rock-cut caves and monoliths to freestanding structural stone temples.',
    majorDynasties: [
      'Imperial Pallavas of Kanchipuram (Simhavishnu, Mahendravarman I, Narasimhavarman I, Rajasimha)',
    ],
    architecturalSignature:
      'Rock-cut mandapas, monolithic granite Rathas carved top-down, open-air cliff reliefs, and early sandstone/granite structural vimanas featuring lion-pilasters and modest enclosure walls.',
    keyDevelopments: [
      'Narasimhavarman I (Mamalla, r. c. 630–668 CE) commissions the Pancha Rathas and Arjuna’s Penance relief',
      'Narasimhavarman II (Rajasimha, r. c. 700–728 CE) builds the structural Shore Temple and Kailasanathar Temple',
      'Pallava Grantha epigraphy and Southeast Asian maritime exchanges flourish',
    ],
    developments: [
      {
        text: 'Transition from rock-cut cave shrines to monolithic top-down granite Rathas and open-air cliff reliefs under Narasimhavarman I (c. 630–668 CE).',
        evidence: 'documented',
        basis: 'Pallava Grantha epigraphs & UNESCO Mahabalipuram Survey',
      },
      {
        text: 'Earliest surviving freestanding structural temples built by Rajasimha (c. 700–728 CE) at the Shore Temple and Kanchipuram Kailasanathar.',
        evidence: 'documented',
        basis: 'Rajasimha Inscriptions & ASI Monument Records',
      },
      {
        text: 'Coastal harbour anchorage at Mamallapuram and partial submergence of earlier Poompuhar shoreline quarters.',
        evidence: 'estimated',
        basis: 'NIO Underwater Surveys & Literary References',
      },
    ],
    sources: [
      {
        title: 'UNESCO World Heritage Centre — Group of Monuments at Mahabalipuram',
        url: 'https://whc.unesco.org/en/list/249/',
      },
      {
        title: 'Archaeological Survey of India — Kailasanathar Temple, Kanchipuram',
        url: 'https://asi.nic.in/',
      },
    ],
  },
  {
    id: 'Imperial Chola',
    name: 'Imperial Chola',
    years: 'c. 9th – 13th C. CE',
    tamilName: 'பிற்காலச் சோழர் காலம்',
    color: '#E07A3F',
    overview:
      'Imperial South Indian power centered in the Kaveri delta under Rajaraja Chola I and Rajendra Chola I, celebrated for monumental granite temple engineering, lost-wax bronze casting, and detailed wall epigraphy.',
    majorDynasties: [
      'Imperial Cholas of Thanjavur & Gangaikonda Cholapuram (Vijayalaya to Rajendra III)',
    ],
    architecturalSignature:
      'Towering pyramidal stone Sri Vimanas over the sanctum (e.g., 66 m at Thanjavur, 55 m concave profile at Gangaikonda Cholapuram), octagonal shikara capstones, interlocking mortar-free granite masonry, and subordinate entrance gopurams.',
    keyDevelopments: [
      'Brihadisvara Temple at Thanjavur consecrated by Rajaraja Chola I in c. 1010 CE',
      'Rajendra Chola I establishes a new capital at Gangaikonda Cholapuram (c. 1025–1035 CE)',
      'Interlocking granite masonry built without mortar and inscribed with royal administrative records',
    ],
    developments: [
      {
        text: 'Brihadisvara Temple consecrated in 1010 CE at Thanjavur with a 66-metre hollow pyramidal Sri Vimana and extensive Tamil/Sanskrit plinth inscriptions.',
        evidence: 'documented',
        basis: 'South Indian Inscriptions (SII) Vol. II & UNESCO Chola Dossier',
      },
      {
        text: 'Rajendra Chola I founds Gangaikonda Cholapuram (c. 1025–1035 CE), constructing a 55-metre concave Sri Vimana and brick royal palaces at Maligaimedu.',
        evidence: 'documented',
        basis: 'TN State Archaeology Maligaimedu Excavations & UNESCO Records',
      },
      {
        text: 'Upper timber superstructures of the Maligaimedu brick royal palace and original Chola wooden ramp systems used during capstone placement.',
        evidence: 'estimated',
        basis: 'Excavated post-holes, iron fittings & architectural inference',
      },
    ],
    sources: [
      {
        title: 'UNESCO World Heritage Centre — Great Living Chola Temples',
        url: 'https://whc.unesco.org/en/list/250/',
      },
      {
        title: 'Tamil Nadu State Department of Archaeology — Maligaimedu Report',
        url: 'https://www.tnarch.gov.in/',
      },
    ],
  },
  {
    id: 'Pandya',
    name: 'Pandya',
    years: 'c. 12th – 14th C. CE (Later Pandya)',
    tamilName: 'பாண்டியர் காலம்',
    color: '#9F7AEA',
    overview:
      'Resurgent Tamil kingdom centered in Madurai during the 12th–14th centuries CE that reshaped Dravidian temple planning by expanding walled prakara courtyards and raising taller rectangular outer entrance gateways.',
    majorDynasties: [
      'Later Imperial Pandyas of Madurai (Jatavarman Sundara Pandyan I, Maravarman Kulasekara)',
    ],
    architecturalSignature:
      'Crucial architectural pivot in Dravidian temple hierarchy: diminishing the relative height of the central sanctum vimana in favor of taller multi-storeyed rectangular entrance gopurams and pillared corridors.',
    keyDevelopments: [
      'Inner sanctum shrines and early eastern gopuram expanded at Madurai Meenakshi Sundaresvara complex',
      'Kaveri and Vaigai agrarian endowments recorded in Pandya stone and copper-plate grants',
    ],
    developments: [
      {
        text: 'Later Pandya monarchs expand the Sundaresvara eastern gopuram and inner walled prakaras of Madurai’s principal temple complex (c. 12th–13th C. CE).',
        evidence: 'documented',
        basis: 'Madurai Temple Epigraphs & Architectural Stratigraphy',
      },
      {
        text: 'Agrarian endowments, pearl-fishery administration, and horse-import trade networks recorded in Pandya inscriptions and Marco Polo’s travel account.',
        evidence: 'documented',
        basis: 'Pandya Stone/Copper-Plate Grants & Contemporary Chronicles',
      },
      {
        text: 'Exact original height and stucco ornamentation of 13th-century Pandya gateways prior to 16th-century Nayak reconstructions.',
        evidence: 'estimated',
        basis: 'Comparative stylistic analysis of surviving granite lower basements',
      },
    ],
    sources: [
      {
        title: 'Encyclopaedia Britannica — Pandya Dynasty & Architecture',
        url: 'https://www.britannica.com/topic/Pandya-dynasty',
      },
      {
        title: 'Madurai District Heritage — Meenakshi Sundareswarar Precinct',
        url: 'https://madurai.nic.in/',
      },
    ],
  },
  {
    id: 'Vijayanagara',
    name: 'Vijayanagara',
    years: 'c. 1336 – 1565 CE',
    tamilName: 'விஜயநகரப் பேரரசு',
    color: '#48BB78',
    overview:
      'Peninsular empire centered at Vijayanagara (Hampi) on the Tungabhadra river, reshaping South Indian temple cities—including Kanchipuram and Hampi—with colossal granite-and-stucco Raya Gopurams, musical pillar halls, and colonnaded market avenues.',
    majorDynasties: [
      'Sangama Dynasty (1336–1485 CE)',
      'Saluva & Tuluva Dynasties (notably Krishnadevaraya, r. 1509–1529 CE)',
    ],
    architecturalSignature:
      'Monumental Raya Gopurams built with dressed stone basements and soaring brick-stucco tiers, composite monolithic pillars (yali riders, musical colonnades), kalyana mandapas, and broad stone bazaar avenues.',
    keyDevelopments: [
      'Krishnadevaraya (r. 1509–1529 CE) builds towering Raya Gopurams at Virupaksha (Hampi) and Ekambareswarar (Kanchipuram)',
      'Vittala Temple Stone Chariot and Ranga Mandapa constructed in Hampi',
      'Portuguese chroniclers Domingo Paes and Fernão Nunes document Vijayanagara urban bazaars',
    ],
    developments: [
      {
        text: 'Krishnadevaraya erects the 1510 CE Virupaksha coronation hall in Hampi and the 59-metre 11-tiered southern Rajagopuram at Ekambareswarar in Kanchipuram (1509 CE).',
        evidence: 'documented',
        basis: 'Krishnadevaraya Royal Epigraphs & Standing Monuments',
      },
      {
        text: 'Construction of the Vittala Temple Stone Chariot Garuda shrine and carved granite musical-pillar mandapa in 16th-century Hampi.',
        evidence: 'documented',
        basis: 'UNESCO Hampi World Heritage Dossier & ASI Survey',
      },
      {
        text: 'Seasonal merchant stalls, textile markets, and temporary festival pavilions lining the stone Hampi Bazaar avenue.',
        evidence: 'estimated',
        basis: 'Account of Domingo Paes (c. 1520 CE) & Extant Colonnades',
      },
    ],
    sources: [
      {
        title: 'UNESCO World Heritage Centre — Group of Monuments at Hampi',
        url: 'https://whc.unesco.org/en/list/241/',
      },
      {
        title: 'Archaeological Survey of India — Hampi Monuments',
        url: 'https://asi.nic.in/',
      },
    ],
  },
  {
    id: 'Nayak',
    name: 'Nayak',
    years: 'c. 16th – 17th C. CE',
    tamilName: 'நாயக்கர் காலம்',
    color: '#ED64A6',
    overview:
      'Regional successor states in Madurai and Thanjavur that introduced Baroque-scale polychrome stucco gopurams, vast sculptured corridor halls, and concentric sacred-city mandala street grids.',
    majorDynasties: [
      'Madurai Nayaks (Viswanatha Nayak, Tirumala Nayak r. 1623–1659 CE)',
      'Thanjavur Nayaks (Sevappa Nayak, Raghunatha Nayak)',
    ],
    architecturalSignature:
      'Monumental multi-tiered polychrome stuccoed gopurams rising up to 50 metres, royal portrait-pillar corridors (Pudu Mandapa), concentric processional streets, and ceremonial Nandi pavilions.',
    keyDevelopments: [
      'Tirumala Nayak (r. 1623–1659 CE) expands Madurai Meenakshi Amman outer gopurams and Pudu Mandapa',
      'Thanjavur Nayaks erect the pillared Nandi Mandapa pavilion inside Brihadisvara courtyard (estimated 16th–17th C. CE)',
    ],
    developments: [
      {
        text: 'Viswanatha Nayak and Tirumala Nayak raise Madurai’s colossal outer polychrome gopurams, thousand-pillared corridors, and Pudu Mandapa.',
        evidence: 'documented',
        basis: 'Standing Madurai Complex & Nayak Chronicle Records',
      },
      {
        text: 'Thanjavur Nayak patrons add the 16-pillared Nandi Mandapa pavilion and refurbish shrines within the Brihadisvara enclosure (c. 16th–17th C. CE).',
        evidence: 'estimated',
        basis: 'Stylistic Stratigraphy of Thanjavur Courtyard Pillars',
      },
      {
        text: 'Historic craft-guild stall alignments along Madurai’s concentric Chithirai/Avani Moola streets and Kanchipuram weaver streets.',
        evidence: 'estimated',
        basis: 'Urban Morphology & Early Modern Guild Topography',
      },
    ],
    sources: [
      {
        title: 'Encyclopaedia Britannica — Meenakshi Temple & Nayak Architecture',
        url: 'https://www.britannica.com/topic/Meenakshi-temple',
      },
      {
        title: 'Archaeological Survey of India — Later Courtyard Additions at Thanjavur',
        url: 'https://asi.nic.in/',
      },
    ],
  },
];

export const LOCATIONS: LocationEntry[] = [
  {
    id: 'poompuhar',
    name: 'Poompuhar',
    tamilName: 'காவிரிப்பூம்பட்டினம்',
    region: 'Mayiladuthurai, Tamil Nadu',
    coordinates: [11.145, 79.855],
    type: 'Ancient Maritime Port & Coastal Archaeology',
    eras: ['Sangam', 'Pallava'],
    primaryEra: 'Sangam',
    periodLabel: 'c. 3rd C. BCE – 5th C. CE (Onshore & Submerged Phases)',
    summary:
      'Celebrated Sangam maritime emporium at the mouth of the Kaveri river, documented through brick harbour structures at Kilaiyur, a Buddhist vihara at Pallavanesvaram, and offshore marine surveys.',
    overview:
      'Known in classical Tamil literature as Kaveripoompattinam and cited in the Periplus of the Erythraean Sea as Camara, Poompuhar linked inland Tamil kingdoms with Indian Ocean trade networks. Coastal excavations have revealed early kiln-fired brick maritime and monastic structures distinct from later stone temple cities.',
    significance:
      'Demonstrates advanced early historic maritime engineering in South India, including an I-shaped brick wharf radiocarbon-dated to circa the 3rd century BCE, Roman Rouletted Ware trade contacts, and evidence of coastal submergence.',
    architecture:
      'Unlike later Chola stone gopuram cities, Sangam-era Poompuhar was constructed in large kiln-fired brick, shell-lime mortar, teak columns, and terracotta roof tiles—evidenced by the Kilaiyur wharf, Vanagiri terracotta ring-wells, and the Pallavanesvaram brick Buddhist vihara.',
    monuments: [
      {
        id: 'kilaiyur-wharf',
        name: 'Kilaiyur Brick Harbour Wharf',
        description:
          'Excavated I-shaped fired-brick jetty with wooden mooring post-holes along a paleochannel of the Kaveri estuary, radiocarbon-dated to c. 3rd century BCE.',
        evidence: 'documented',
        era: 'Sangam',
        coordinates: [11.142, 79.851],
        sourceNote: 'ASI Kilaiyur excavations & radiocarbon chronology',
      },
      {
        id: 'pallavanesvaram-vihara',
        name: 'Pallavanesvaram Buddhist Vihara',
        description:
          'Excavated burnt-brick monastic cells, Buddha-pada limestone slab, and bronze Buddha votive figure attesting to Poompuhar’s post-Sangam / early Pallava-era Buddhist centre.',
        evidence: 'documented',
        era: 'Pallava',
        coordinates: [11.148, 79.844],
        sourceNote: 'ASI Pallavanesvaram excavation reports',
      },
      {
        id: 'kalangaraivilakkam-beacon',
        name: 'Coastal Beacon Tower (Kalangaraivilakkam)',
        description:
          'Night lighthouse described in Silappathikaram and Perumpanarruppadai guiding ships past Kaveri shoals; correlated tentatively with offshore masonry anomalies.',
        evidence: 'estimated',
        era: 'Sangam',
        coordinates: [11.147, 79.862],
        sourceNote: 'Sangam poetry & NIO offshore acoustic survey anomalies',
      },
      {
        id: 'maruvurpakkam-angadi',
        name: 'Maruvurpakkam Angadi & Customs Precinct',
        description:
          'Coastal day-and-night marketplace and royal tiger-sealed cargo quarter vividly described in Pattinappalai; surface finds include beads and Chola copper coins, while exact building footprints remain unexcavated.',
        evidence: 'speculative',
        era: 'Sangam',
        coordinates: [11.144, 79.854],
        sourceNote: 'Pattinappalai literary reconstruction',
      },
    ],
    timeline: [
      {
        era: 'Sangam',
        years: 'c. 300 BCE',
        event: 'I-shaped brick harbour wharf constructed at Kilaiyur along the Kaveri mouth.',
      },
      {
        era: 'Sangam',
        years: 'c. 1st – 2nd C. CE',
        event: 'Maritime trade peak with Mediterranean (Yavana) vessels; documented in Pattinappalai and the Periplus.',
      },
      {
        era: 'Sangam',
        years: 'c. 3rd – 5th C. CE',
        event: 'Brick Buddhist monastic complex flourishes at Pallavanesvaram.',
      },
      {
        era: 'Pallava',
        years: 'c. 5th – 6th C. CE (Estimated)',
        event: 'Severe coastal erosion and sea transgression submerge outer harbour quarters.',
      },
    ],
    images: [
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bb/Pallavaneswaram_excavations_%2811%29.jpg/1280px-Pallavaneswaram_excavations_%2811%29.jpg',
        alt: 'Excavated burnt-brick walls at the Pallavanesvaram archaeological site in Poompuhar',
        caption: 'Excavated burnt-brick monastic remains at Pallavanesvaram, Poompuhar.',
        credit: 'Ssriram mt / Wikimedia Commons',
        licence: 'CC BY-SA 3.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Pallavaneswaram_excavations_(11).jpg',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ad/Pallavaneswaram_excavations_%289%29.jpg/1280px-Pallavaneswaram_excavations_%289%29.jpg',
        alt: 'Brick masonry courses exposed during excavations at Pallavanesvaram, Poompuhar',
        caption: 'Early historic brick masonry structure uncovered at Pallavanesvaram.',
        credit: 'Ssriram mt / Wikimedia Commons',
        licence: 'CC BY-SA 3.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Pallavaneswaram_excavations_(9).jpg',
      },
      {
        src: null,
        neededSubject: 'Kilaiyur I-shaped Sangam brick wharf excavation & Poompuhar coastal shoreline',
        alt: 'Photograph needed: Kilaiyur Sangam brick wharf excavation at Poompuhar',
        caption: 'Kilaiyur brick wharf trench documentation (photograph needed).',
        credit: 'Pending archival upload',
        licence: 'Not yet supplied',
        sourceUrl: '',
      },
    ],
    sources: [
      {
        title: 'Archaeological Survey of India (ASI) — Kaveripattinam Excavations',
        url: 'https://asi.nic.in/',
      },
      {
        title: 'Tamil Nadu State Department of Archaeology — Poompuhar Maritime Heritage',
        url: 'https://www.tnarch.gov.in/',
      },
    ],
    quickPrompts: [
      'What did ASI excavations find at Kilaiyur and Pallavanesvaram?',
      'How do Sangam-era brick wharves differ from later stone temple cities?',
      'What evidence exists for coastal submergence at Poompuhar?',
    ],
  },
  {
    id: 'thanjavur',
    name: 'Thanjavur',
    tamilName: 'தஞ்சாவூர் பெருவுடையார் கோயில்',
    region: 'Thanjavur, Tamil Nadu',
    coordinates: [10.7828, 79.1318],
    type: 'Imperial Chola Capital & UNESCO Temple Complex',
    eras: ['Imperial Chola', 'Nayak'],
    primaryEra: 'Imperial Chola',
    periodLabel: 'Consecrated c. 1010 CE · Nayak Additions 16th–17th C. CE',
    summary:
      'Heart of the Imperial Chola dynasty, anchored by Rajaraja Chola I’s Brihadisvara Temple—featuring a 66-metre granite Sri Vimana, interlocking mortar-free masonry, and royal wall inscriptions.',
    overview:
      'Consecrated around 1010 CE as Rajarajesvaram, the Brihadisvara Temple at Thanjavur marks the pinnacle of Imperial Chola architectural engineering. Built entirely of dressed granite transported across the Kaveri plains, its hollow pyramidal tower dominates the double-walled courtyard.',
    significance:
      'A UNESCO World Heritage monument whose granite basement walls preserve hundreds of detailed Tamil and Sanskrit inscriptions documenting Chola administration, revenue, temple musicians, bronze icons, and regional trade.',
    architecture:
      'Defines high Imperial Chola style: the 13-tiered Sri Vimana over the sanctum (approx. 66 m) far exceeds the height of the twin eastern gopurams (Rajarajan and Keralantakan), inverting the later Pandya/Nayak focus on outer gateways. The Nandi pavilion in the main courtyard is a later Nayak-period addition.',
    monuments: [
      {
        id: 'brihadisvara-vimana',
        name: 'Brihadisvara Sri Vimana & Sanctum',
        description:
          'Monumental 13-tiered hollow pyramidal granite tower rising roughly 66 metres, crowned by an octagonal shikara capstone and gilded copper kalasa.',
        evidence: 'documented',
        era: 'Imperial Chola',
        coordinates: [10.7828, 79.1315],
        sourceNote: 'Rajaraja Chola I inscriptions (SII Vol. II) & UNESCO dossier',
      },
      {
        id: 'rajarajan-keralantakan-gopurams',
        name: 'Rajarajan & Keralantakan Gopurams',
        description:
          'Paired eastern ceremonial gateways piercing the double-walled granite prakara courtyard, subordinate in scale to the main Sri Vimana.',
        evidence: 'documented',
        era: 'Imperial Chola',
        coordinates: [10.7828, 79.1332],
        sourceNote: 'ASI architectural survey of Brihadisvara',
      },
      {
        id: 'thanjavur-nandi-mandapa',
        name: 'Nayak Nandi Mandapa Pavilion',
        description:
          'Sixteen-pillared open pavilion housing the colossal monolithic granite Nandi facing the sanctum, constructed centuries after 1010 CE under Nayak patronage.',
        evidence: 'estimated',
        era: 'Nayak',
        coordinates: [10.7828, 79.1322],
        sourceNote: 'Architectural stratigraphy of Thanjavur Nayak pillars (16th–17th C. CE)',
      },
    ],
    timeline: [
      {
        era: 'Imperial Chola',
        years: '1010 CE',
        event: 'Rajaraja Chola I consecrates the Brihadisvara Temple and installs the gilded finial.',
      },
      {
        era: 'Imperial Chola',
        years: '1010 – 1014 CE',
        event: 'Royal donations of land, bronze processional deities, and temple grants inscribed on the granite plinth.',
      },
      {
        era: 'Nayak',
        years: 'c. 16th – 17th C. CE (Estimated)',
        event: 'Thanjavur Nayak rulers erect the pillared Nandi Mandapa pavilion and refurbish courtyard shrines.',
      },
    ],
    images: [
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a3/Brihadeeswara_Temple_-_Thanjavur.jpg/1280px-Brihadeeswara_Temple_-_Thanjavur.jpg',
        alt: 'Brihadisvara Temple granite Sri Vimana and courtyard in Thanjavur',
        caption: 'Brihadisvara Temple Sri Vimana and granite enclosure, Thanjavur (c. 1010 CE).',
        credit: 'Jayadev Sai Challa / Wikimedia Commons',
        licence: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Brihadeeswara_Temple_-_Thanjavur.jpg',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/Brihadeeswarar_Temple%2CThanjavur.jpg/1280px-Brihadeeswarar_Temple%2CThanjavur.jpg',
        alt: 'Wide view of Brihadisvara Temple complex showing the tiered tower and courtyard',
        caption: 'Wide perspective of the Brihadisvara Sri Vimana and eastern courtyard axis.',
        credit: 'Devakarthik Ramesh / Wikimedia Commons',
        licence: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Brihadeeswarar_Temple,Thanjavur.jpg',
      },
    ],
    sources: [
      {
        title: 'UNESCO World Heritage Centre — Great Living Chola Temples',
        url: 'https://whc.unesco.org/en/list/250/',
      },
      {
        title: 'Archaeological Survey of India — Brihadisvara Temple, Thanjavur',
        url: 'https://asi.nic.in/',
      },
    ],
    quickPrompts: [
      'Why is the Brihadisvara Sri Vimana taller than its entrance gopurams?',
      'What do the wall inscriptions at Thanjavur record?',
      'Which structures in the Thanjavur complex belong to the later Nayak period?',
    ],
  },
  {
    id: 'mahabalipuram',
    name: 'Mahabalipuram',
    tamilName: 'மாமல்லபுரம்',
    region: 'Chengalpattu Coast, Tamil Nadu',
    coordinates: [12.6164, 80.1993],
    type: 'Pallava Rock-Cut Monuments & Maritime Port',
    eras: ['Pallava'],
    primaryEra: 'Pallava',
    periodLabel: '7th – 8th Century CE',
    summary:
      'Royal seaport of the Pallava dynasty where 7th–8th century sculptors carved the monolithic Pancha Rathas, monumental open-air reliefs, and the structural granite Shore Temple overlooking the Bay of Bengal.',
    overview:
      'Known in Pallava inscriptions as Mamallapuram after King Narasimhavarman I (Mamalla), this coastal granite ridge preserves an extraordinary laboratory of early Dravidian stone architecture—moving within a single century from cave excavations to freestanding structural temples.',
    significance:
      'A UNESCO World Heritage Group of Monuments illustrating the birth of permanent stone architecture in South India alongside Pallava overseas maritime connections to Sri Lanka and Southeast Asia.',
    architecture:
      'Distinctly Pallava (7th–8th C. CE): slender stepped granite vimanas with lion-pilasters and small monolithic guardian walls, rock-cut pillared caves, and top-down carved monoliths (Pancha Rathas)—predating the colossal Chola towers by three centuries.',
    monuments: [
      {
        id: 'shore-temple',
        name: 'Pallava Shore Temple',
        description:
          'Early structural granite complex built by Rajasimha (Narasimhavarman II, c. 700–728 CE) with twin stepped vimanas facing the Bay of Bengal surf.',
        evidence: 'documented',
        era: 'Pallava',
        coordinates: [12.6165, 80.1994],
        sourceNote: 'Rajasimha Pallava inscriptions & ASI Coastal Heritage Survey',
      },
      {
        id: 'pancha-rathas',
        name: 'Pancha Rathas Monoliths',
        description:
          'Five freestanding monolithic shrines sculpted top-down from a single charnockite granite outcrop, translating timber hut and chaitya forms into stone.',
        evidence: 'documented',
        era: 'Pallava',
        coordinates: [12.609, 80.1897],
        sourceNote: 'Pallava Grantha inscriptions & UNESCO dossier',
      },
      {
        id: 'arjunas-penance',
        name: 'Arjuna’s Penance / Descent of the Ganges Relief',
        description:
          'Monumental open-air granite cliff (c. 29 m × 13 m) sculpted in the mid-7th century CE with ascetics, elephants, and celestial figures flanking a natural cleft.',
        evidence: 'documented',
        era: 'Pallava',
        coordinates: [12.6177, 80.1924],
        sourceNote: 'ASI Mamallapuram Monument Survey',
      },
      {
        id: 'pallava-harbour',
        name: 'Mamallapuram Ancient Harbour Anchorage',
        description:
          'Maritime port praised by poet Thirumangai Alvar and noted by Xuanzang; submerged stone blocks offshore suggest coastal wall remains, though exact wharf layout is estimated.',
        evidence: 'estimated',
        era: 'Pallava',
        coordinates: [12.619, 80.198],
        sourceNote: 'Periya Thirumozhi & NIO underwater explorations',
      },
    ],
    timeline: [
      {
        era: 'Pallava',
        years: 'c. 630 – 668 CE',
        event: 'Narasimhavarman I (Mamalla) commissions cave temples, Pancha Rathas, and the open-air cliff relief.',
      },
      {
        era: 'Pallava',
        years: 'c. 700 – 728 CE',
        event: 'Narasimhavarman II (Rajasimha) constructs the twin-towered structural Shore Temple.',
      },
    ],
    images: [
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/Shore_Temple_Mahabalipuram.jpg/1280px-Shore_Temple_Mahabalipuram.jpg',
        alt: 'Twin granite towers of the Pallava Shore Temple facing the Bay of Bengal at Mahabalipuram',
        caption: 'Pallava Shore Temple (c. 700–728 CE) on the Bay of Bengal shoreline.',
        credit: 'Mkamath1976 / Wikimedia Commons',
        licence: 'CC BY-SA 3.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Shore_Temple_Mahabalipuram.jpg',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3a/Shore_temple_-_mahabalipuram.JPG/1280px-Shore_temple_-_mahabalipuram.JPG',
        alt: 'Profile view of the stepped Shore Temple vimanas and coastal wall at Mahabalipuram',
        caption: 'Stepped granite vimanas and coastal stone enclosure at Mahabalipuram.',
        credit: 'Ashok.mysore / Wikimedia Commons',
        licence: 'CC BY-SA 3.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Shore_temple_-_mahabalipuram.JPG',
      },
      {
        src: null,
        neededSubject: 'Pancha Rathas monolithic rock-cut granite shrines at Mahabalipuram',
        alt: 'Photograph needed: Pancha Rathas monoliths at Mahabalipuram',
        caption: 'Pancha Rathas monolithic shrines (photograph needed).',
        credit: 'Pending archival upload',
        licence: 'Not yet supplied',
        sourceUrl: '',
      },
    ],
    sources: [
      {
        title: 'UNESCO World Heritage Centre — Group of Monuments at Mahabalipuram',
        url: 'https://whc.unesco.org/en/list/249/',
      },
      {
        title: 'Archaeological Survey of India — Mamallapuram',
        url: 'https://asi.nic.in/',
      },
    ],
    quickPrompts: [
      'How do the Pancha Rathas demonstrate the shift from wood to stone architecture?',
      'What distinguishes Pallava temples at Mahabalipuram from Chola temples?',
      'Why was Mahabalipuram crucial to Pallava maritime trade?',
    ],
  },
  {
    id: 'madurai',
    name: 'Madurai',
    tamilName: 'மதுரை மீனாட்சி அம்மன் நகரம்',
    region: 'Madurai, Tamil Nadu',
    coordinates: [9.9195, 78.1193],
    type: 'Pandya & Nayak Temple Mandala City',
    eras: ['Sangam', 'Pandya', 'Nayak'],
    primaryEra: 'Nayak',
    periodLabel: 'Ancient Sangam Capital · Standing Complex 13th – 17th C. CE',
    summary:
      'Ancient Pandya capital on the Vaigai river whose living urban layout centers on the Meenakshi Sundaresvara Temple, famed for towering polychrome Nayak gopurams and concentric Chithirai festival streets.',
    overview:
      'Celebrated since Sangam poetry (Maduraikkanchi) as the seat of Tamil literary academies, Madurai’s present monumental cityscape reflects Later Pandya expansions and the grand architectural patronage of the Madurai Nayaks in the 16th–17th centuries CE.',
    significance:
      'One of South India’s premier living temple-cities, demonstrating concentric mandala urbanism where guild streets, sacred water tanks, and colossal gopuram gateways radiate around dual central shrines.',
    architecture:
      'Hallmark Pandya-to-Nayak transition: unlike Brihadisvara’s towering central vimana, Madurai prioritizes soaring outer polychrome stuccoed gopurams (up to 50 m), expansive carved corridor halls (Ayirakkal Mandapa), and the stepped Potramarai Lotus Tank.',
    monuments: [
      {
        id: 'sundaresvara-east-gopuram',
        name: 'Sundaresvara Inner Sanctum & Early Eastern Gopuram',
        description:
          'Later Pandya masonry core and the 13th-century eastern entrance gateway (Mottai / Sundara Pandya foundation phase), marking Madurai’s transition to gateway-centric temple planning.',
        evidence: 'documented',
        era: 'Pandya',
        coordinates: [9.9196, 78.1199],
        sourceNote: 'Later Pandya temple inscriptions & lower granite stratigraphy',
      },
      {
        id: 'meenakshi-gopurams',
        name: 'Meenakshi Amman Polychrome Gopurams',
        description:
          'Twelve towering gateway towers—dominated by the monumental outer Madurai Nayak gopurams covered in painted lime-stucco sculptures.',
        evidence: 'documented',
        era: 'Nayak',
        coordinates: [9.9195, 78.1193],
        sourceNote: 'Temple inscriptions & extant 16th–17th C. CE Nayak architecture',
      },
      {
        id: 'potramarai-kulam',
        name: 'Potramarai Kulam (Golden Lotus Tank)',
        description:
          'Stepped granite temple tank bordered by painted corridors inside the southern precinct, expanded in historic Pandya–Nayak phases and celebrated in classical Tamil tradition.',
        evidence: 'documented',
        era: 'Pandya',
        coordinates: [9.9189, 78.1196],
        sourceNote: 'Extant temple tank & Paripadal / Thiruvilaiyadal tradition',
      },
      {
        id: 'chithirai-bazaar-mandala',
        name: 'Concentric Chithirai & Avani Moola Bazaar Streets',
        description:
          'Concentric rectangular street rings enclosing the temple walls for guilds and processions; while street geometry is preserved, historical 17th-century stall arrangements are estimated.',
        evidence: 'estimated',
        era: 'Nayak',
        coordinates: [9.9206, 78.1185],
        sourceNote: 'Historic Madurai urban morphology & Nayak records',
      },
    ],
    timeline: [
      {
        era: 'Sangam',
        years: 'c. 3rd C. BCE – 3rd C. CE',
        event: 'Pandya capital praised in Maduraikkanchi along the Vaigai river.',
      },
      {
        era: 'Pandya',
        years: '12th – 13th C. CE',
        event: 'Later Pandya kings construct inner sanctum structures and the earliest eastern gopuram.',
      },
      {
        era: 'Nayak',
        years: '16th – 17th C. CE',
        event: 'Viswanatha Nayak and Tirumala Nayak raise the outer polychrome gopurams, Pudu Mandapa, and concentric street grid.',
      },
    ],
    images: [
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Meenakshi_Amman_Temple%2C_Madurai.jpg/1280px-Meenakshi_Amman_Temple%2C_Madurai.jpg',
        alt: 'Towering polychrome gopuram of Meenakshi Amman Temple in Madurai',
        caption: 'Polychrome stuccoed gopuram rising over the Meenakshi Amman Temple, Madurai.',
        credit: 'DCSJ / Wikimedia Commons',
        licence: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Meenakshi_Amman_Temple,_Madurai.jpg',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/62/Meenakshi_Temple.jpg/1280px-Meenakshi_Temple.jpg',
        alt: 'Architectural overview of Meenakshi Sundaresvara Temple towers in Madurai',
        caption: 'Outer gopurams and mandala enclosure of the Madurai Meenakshi complex.',
        credit: 'Redmanored / Wikimedia Commons',
        licence: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Meenakshi_Temple.jpg',
      },
      {
        src: null,
        neededSubject: 'Potramarai Kulam (Golden Lotus Tank) inside Madurai Meenakshi Amman Temple',
        alt: 'Photograph needed: Potramarai Kulam tank at Madurai',
        caption: 'Potramarai Kulam stepped sacred tank (photograph needed).',
        credit: 'Pending archival upload',
        licence: 'Not yet supplied',
        sourceUrl: '',
      },
    ],
    sources: [
      {
        title: 'Madurai District Heritage & Tourism — Meenakshi Sundareswarar Temple',
        url: 'https://madurai.nic.in/',
      },
      {
        title: 'Encyclopaedia Britannica — Meenakshi Temple & Madurai Architecture',
        url: 'https://www.britannica.com/topic/Meenakshi-temple',
      },
    ],
    quickPrompts: [
      'How does Madurai’s concentric street plan reflect temple-centered urbanism?',
      'What makes Nayak-period gopurams different from Imperial Chola vimanas?',
      'What is the historical significance of Potramarai Kulam?',
    ],
  },
  {
    id: 'gangaikonda-cholapuram',
    name: 'Gangaikonda Cholapuram',
    tamilName: 'கங்கைகொண்ட சோழபுரம்',
    region: 'Ariyalur, Tamil Nadu',
    coordinates: [11.2058, 79.4494],
    type: 'Imperial Chola Capital & UNESCO Temple',
    eras: ['Imperial Chola'],
    primaryEra: 'Imperial Chola',
    periodLabel: 'Founded c. 1025 CE · Temple c. 1035 CE',
    summary:
      'Imperial Chola capital founded by Rajendra Chola I to commemorate his northern expedition to the Ganges, featuring a gracefully curved 55-metre granite vimana and excavated royal brick palace ruins at nearby Maligaimedu.',
    overview:
      'Serving as the Chola imperial capital for over two centuries (c. 1025–1279 CE), Gangaikonda Cholapuram pairs the sculptural refinement of Rajendra Chola I’s Brihadisvara temple with archaeological remains of the royal residential quarters at Maligaimedu.',
    significance:
      'Part of the UNESCO Great Living Chola Temples, showcasing the stylistic evolution from Thanjavur’s austere straight-edged pyramid to a subtly concave, richly sculpted granite vimana.',
    architecture:
      'The 9-tiered Sri Vimana (c. 55 m) adopts a graceful concave parabolic silhouette resting on an elevated jagati plinth, paired with an expansive pillared maha-mandapa and the lion-portal Simhakeni stepped well. At Maligaimedu, royal palaces were constructed of burnt brick walls and tiled timber pavilions.',
    monuments: [
      {
        id: 'gkc-brihadisvara',
        name: 'Brihadisvara Temple (Curved Chola Vimana)',
        description:
          'Standing 9-tiered granite temple completed under Rajendra Chola I (c. 1035 CE), distinguished by its inward-curving pyramidal profile and deep niche sculptures.',
        evidence: 'documented',
        era: 'Imperial Chola',
        coordinates: [11.2058, 79.4494],
        sourceNote: 'Rajendra Chola I inscriptions & UNESCO Great Living Chola Temples dossier',
      },
      {
        id: 'maligaimedu-palace',
        name: 'Maligaimedu Royal Palace Excavations',
        description:
          'Excavated burnt-brick palace walls, granite pillar sockets, iron nails, and Chinese celadon porcelain sherds; upper timber superstructures remain estimated.',
        evidence: 'documented',
        era: 'Imperial Chola',
        coordinates: [11.2085, 79.4415],
        sourceNote: 'Tamil Nadu State Department of Archaeology excavations at Maligaimedu',
      },
      {
        id: 'simhakeni-well',
        name: 'Simhakeni Lion-Portal Sacred Well',
        description:
          'Subterranean stepped well inside the temple courtyard guarded by a sculpted lion entrance portal; associated with Chola royal consecration lore.',
        evidence: 'estimated',
        era: 'Imperial Chola',
        coordinates: [11.2063, 79.4499],
        sourceNote: 'Extant courtyard monument & later architectural modifications',
      },
    ],
    timeline: [
      {
        era: 'Imperial Chola',
        years: 'c. 1025 CE',
        event: 'Rajendra Chola I establishes Gangaikonda Cholapuram as the new imperial capital.',
      },
      {
        era: 'Imperial Chola',
        years: 'c. 1035 CE',
        event: 'Consecration of the Brihadisvara temple with its 55-metre curved granite vimana.',
      },
      {
        era: 'Imperial Chola',
        years: '11th – 13th C. CE',
        event: 'Royal palace complex at Maligaimedu functions until the late 13th-century decline of the Chola dynasty.',
      },
    ],
    images: [
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9e/Gangaikondacholapuram_Temple_4.jpg/1280px-Gangaikondacholapuram_Temple_4.jpg',
        alt: 'Curved granite Sri Vimana of the Brihadisvara Temple at Gangaikonda Cholapuram',
        caption: 'Curved 9-tiered granite Sri Vimana at Gangaikonda Cholapuram (c. 1035 CE).',
        credit: 'QiNi / Wikimedia Commons',
        licence: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Gangaikondacholapuram_Temple_4.jpg',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/59/Gangaikonda_CholaPuram.JPG/1280px-Gangaikonda_CholaPuram.JPG',
        alt: 'Full view of the Gangaikonda Cholapuram temple tower and plinth',
        caption: 'Exterior elevation showing the jagati plinth and sculptural niches at Gangaikonda Cholapuram.',
        credit: 'Wikimedia Commons Contributor',
        licence: 'CC BY-SA 3.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Gangaikonda_CholaPuram.JPG',
      },
      {
        src: null,
        neededSubject: 'Maligaimedu Chola royal brick palace excavations near Gangaikonda Cholapuram',
        alt: 'Photograph needed: Maligaimedu royal palace brick excavation',
        caption: 'Maligaimedu excavated brick foundations (photograph needed).',
        credit: 'Pending archival upload',
        licence: 'Not yet supplied',
        sourceUrl: '',
      },
    ],
    sources: [
      {
        title: 'UNESCO World Heritage Centre — Gangaikondacholisvaram Temple',
        url: 'https://whc.unesco.org/en/list/250/',
      },
      {
        title: 'Tamil Nadu State Department of Archaeology — Maligaimedu Excavations',
        url: 'https://www.tnarch.gov.in/',
      },
    ],
    quickPrompts: [
      'How does the Gangaikonda Cholapuram vimana compare geometrically to Thanjavur?',
      'What artifacts were uncovered at the Maligaimedu Chola palace site?',
      'Why did Rajendra Chola I move the Chola capital here?',
    ],
  },
  {
    id: 'hampi',
    name: 'Hampi',
    tamilName: 'விஜயநகரம் / ஹம்பி',
    region: 'Vijayanagara, Karnataka',
    coordinates: [15.335, 76.46],
    type: 'Vijayanagara Imperial Capital & Boulder Valley',
    eras: ['Vijayanagara'],
    primaryEra: 'Vijayanagara',
    periodLabel: 'c. 1336 – 1565 CE',
    summary:
      'Ruined capital of the Vijayanagara Empire set amid dramatic granite boulder hills along the Tungabhadra river, preserving the living Virupaksha Temple, the Vittala Stone Chariot, and colonnaded market avenues.',
    overview:
      'Founded in the 14th century and reaching its zenith under Krishnadevaraya (r. 1509–1529 CE), Vijayanagara was described by European and Persian travellers as one of the wealthiest cities of the early modern world.',
    significance:
      'A UNESCO World Heritage landscape that showcases Vijayanagara’s synthesis of South Indian granite temple architecture, defensive boulder-integrated fortifications, hydraulic aqueducts, and royal court complexes.',
    architecture:
      'Vijayanagara granite style: massive Raya Gopurams raised in brick-and-stucco above stone basements, composite monolithic pillars carved with yali beasts and musical columns, and broad colonnaded stone bazaar streets leading directly from temple gateways.',
    monuments: [
      {
        id: 'vittala-stone-chariot',
        name: 'Vittala Temple Stone Chariot',
        description:
          'Sixteenth-century Garuda shrine sculpted as an ornate four-wheeled temple chariot from interlocking granite blocks beside the Vittala musical-pillar mandapa.',
        evidence: 'documented',
        era: 'Vijayanagara',
        coordinates: [15.3426, 76.4754],
        sourceNote: 'ASI Hampi architectural survey & UNESCO dossier',
      },
      {
        id: 'virupaksha-raya-gopuram',
        name: 'Virupaksha Temple & Raya Gopuram',
        description:
          'Principal living temple on the southern bank of the Tungabhadra, anchored by Krishnadevaraya’s 1510 CE coronation hall and towering eastern Raya Gopuram.',
        evidence: 'documented',
        era: 'Vijayanagara',
        coordinates: [15.335, 76.46],
        sourceNote: 'Krishnadevaraya 1510 CE coronation inscriptions',
      },
      {
        id: 'hampi-bazaar-avenue',
        name: 'Hampi Bazaar Colonnaded Street',
        description:
          'Broad stone-paved avenue stretching east from Virupaksha Temple, flanked by two-storeyed stone pavilion ruins; eyewitness accounts by Domingo Paes describe bustling gem and horse markets.',
        evidence: 'estimated',
        era: 'Vijayanagara',
        coordinates: [15.335, 76.464],
        sourceNote: 'Extant pavilion colonnades & Chronicle of Domingo Paes (c. 1520 CE)',
      },
    ],
    timeline: [
      {
        era: 'Vijayanagara',
        years: 'c. 1336 CE',
        event: 'Harihara I and Bukka Raya I establish the Vijayanagara kingdom along the Tungabhadra river.',
      },
      {
        era: 'Vijayanagara',
        years: '1509 – 1529 CE',
        event: 'Under Krishnadevaraya, Virupaksha’s Raya Gopuram and the Vittala Temple complex are expanded.',
      },
      {
        era: 'Vijayanagara',
        years: '1565 CE',
        event: 'Following the Battle of Talikota, the imperial capital is abandoned and enters ruin.',
      },
    ],
    images: [
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c8/Stone_Chariot_at_Vittala_temple%2C_Hampi.jpg/1280px-Stone_Chariot_at_Vittala_temple%2C_Hampi.jpg',
        alt: 'Carved granite Stone Chariot shrine inside the Vittala Temple complex at Hampi',
        caption: 'Vittala Temple Stone Chariot dedicated to Garuda, Hampi (16th century CE).',
        credit: 'Corrector007 / Wikimedia Commons',
        licence: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Stone_Chariot_at_Vittala_temple,_Hampi.jpg',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2e/Hampi_chariot.jpg/1280px-Hampi_chariot.jpg',
        alt: 'Close view of the sculpted stone wheels and granite chassis of the Hampi Stone Chariot',
        caption: 'Sculpted granite wheels and stepped chariot plinth at Vittala Temple, Hampi.',
        credit: 'Apadegal / Wikimedia Commons',
        licence: 'CC BY-SA 3.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Hampi_chariot.jpg',
      },
      {
        src: null,
        neededSubject: 'Virupaksha Temple eastern Raya Gopuram and Hampi Bazaar colonnaded avenue',
        alt: 'Photograph needed: Virupaksha Temple and Hampi Bazaar',
        caption: 'Virupaksha Temple Raya Gopuram & Hampi Bazaar (photograph needed).',
        credit: 'Pending archival upload',
        licence: 'Not yet supplied',
        sourceUrl: '',
      },
    ],
    sources: [
      {
        title: 'UNESCO World Heritage Centre — Group of Monuments at Hampi',
        url: 'https://whc.unesco.org/en/list/241/',
      },
      {
        title: 'Archaeological Survey of India — Hampi Circle',
        url: 'https://asi.nic.in/',
      },
    ],
    quickPrompts: [
      'What did Portuguese traveller Domingo Paes record about Hampi Bazaar?',
      'How is the Vittala Stone Chariot constructed?',
      'Why is Hampi significant for understanding Vijayanagara urban design?',
    ],
  },
  {
    id: 'keeladi',
    name: 'Keeladi',
    tamilName: 'கீழடி சங்ககால நகரம்',
    region: 'Sivaganga (Vaigai Basin), Tamil Nadu',
    coordinates: [9.855, 78.203],
    type: 'Sangam Urban Archaeological Excavation',
    eras: ['Sangam'],
    primaryEra: 'Sangam',
    periodLabel: 'c. 6th Century BCE – 1st Century CE',
    summary:
      'Landmark Sangam-era urban settlement along the Vaigai river revealing planned burnt-brick residential structures, covered terracotta drainage channels, ring-wells, dyeing vats, and over a thousand Tamili-inscribed potsherds.',
    overview:
      'Excavated first by the Archaeological Survey of India and subsequently by the Tamil Nadu State Department of Archaeology across multiple phases, Keeladi provides direct material proof of a literate, secular urban society in southern Tamil Nadu during the mid-first millennium BCE.',
    significance:
      'AMS radiocarbon dating of cultural deposits pushes the antiquity of Sangam urbanism and Tamil-Brahmi (Tamili) literacy in the Vaigai valley back to circa the 6th century BCE.',
    architecture:
      'Secular urban brick engineering: standardized kiln-fired bricks bonded with lime mortar, open residential courtyards, covered ceramic drainage pipes, stacked terracotta ring-wells, and brick textile-dyeing vats—topped historically by timber posts and grooved clay roof tiles.',
    monuments: [
      {
        id: 'keeladi-brick-houses',
        name: 'Excavated Burnt-Brick Houses & Covered Drains',
        description:
          'Multi-roomed brick structural foundations with lime-plastered floors and interlocking terracotta drainage channels sloping cleanly away from domestic courtyards.',
        evidence: 'documented',
        era: 'Sangam',
        coordinates: [9.8552, 78.2031],
        sourceNote: 'ASI & Tamil Nadu State Archaeology Keeladi Excavation Reports',
      },
      {
        id: 'keeladi-ring-wells',
        name: 'Terracotta Ring-Wells & Water Management',
        description:
          'Deep circular wells lined with stacked baked-clay rings providing clean groundwater across the urban settlement.',
        evidence: 'documented',
        era: 'Sangam',
        coordinates: [9.8548, 78.2035],
        sourceNote: 'TN Archaeology Keeladi Phase IV–IX trench records',
      },
      {
        id: 'keeladi-dyeing-pottery',
        name: 'Black-and-Red Ware & Brick Dyeing Vats',
        description:
          'Artisanal workshop area featuring brick-built dyeing tanks, spindle whorls, carnelian beads, and Black-and-Red Ware pottery bearing Tamili personal names.',
        evidence: 'documented',
        era: 'Sangam',
        coordinates: [9.8555, 78.2028],
        sourceNote: 'TN Archaeology Tamili Graffiti Corpus & AMS Radiocarbon Report',
      },
    ],
    timeline: [
      {
        era: 'Sangam',
        years: 'c. 6th – 4th C. BCE',
        event: 'Earliest dated occupational strata and Tamil-Brahmi inscribed sherds along the Vaigai basin.',
      },
      {
        era: 'Sangam',
        years: 'c. 3rd – 1st C. BCE',
        event: 'Peak burnt-brick residential building phase, covered terracotta drains, and craft guilds.',
      },
    ],
    images: [
      {
        src: 'https://upload.wikimedia.org/wikipedia/commons/c/cc/Keeladi_excavacation_site1.jpg',
        alt: 'Excavated Sangam-era brick structures and trenches at Keeladi in Sivaganga district',
        caption: 'Burnt-brick residential structures uncovered in the Keeladi excavation trenches.',
        credit: 'பா.ஜம்புலிங்கம் / Wikimedia Commons',
        licence: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Keeladi_excavacation_site1.jpg',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/18/Keeladi_Excavation_Camp.jpg/1280px-Keeladi_Excavation_Camp.jpg',
        alt: 'Excavated Sangam pottery and structural artifacts displayed at the Keeladi camp',
        caption: 'Sangam-era ceramic finds and site documentation at Keeladi.',
        credit: 'Paramatamil / Wikimedia Commons',
        licence: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Keeladi_Excavation_Camp.jpg',
      },
      {
        src: null,
        neededSubject: 'Keeladi covered terracotta drainage channels and stacked ring-well trench',
        alt: 'Photograph needed: Keeladi terracotta drainage and ring-well trench',
        caption: 'Keeladi terracotta drainage & ring-well engineering (photograph needed).',
        credit: 'Pending archival upload',
        licence: 'Not yet supplied',
        sourceUrl: '',
      },
    ],
    sources: [
      {
        title: 'Tamil Nadu State Department of Archaeology — Keeladi: An Urban Settlement of Sangam Age on the Banks of River Vaigai',
        url: 'https://www.tnarch.gov.in/',
      },
      {
        title: 'Archaeological Survey of India — Keeladi Excavation Records',
        url: 'https://asi.nic.in/',
      },
    ],
    quickPrompts: [
      'Why were the Keeladi AMS radiocarbon dates transformative for Sangam archaeology?',
      'What do the covered drains and ring-wells reveal about urban planning at Keeladi?',
      'What scripts appear on the Keeladi pottery sherds?',
    ],
  },
  {
    id: 'kanchipuram',
    name: 'Kanchipuram',
    tamilName: 'காஞ்சிபுரம் கோயில் நகரம்',
    region: 'Kanchipuram, Tamil Nadu',
    coordinates: [12.8422, 79.6897],
    type: 'Pallava Capital & Temple-Weaver City',
    eras: ['Sangam', 'Pallava', 'Imperial Chola', 'Vijayanagara'],
    primaryEra: 'Pallava',
    periodLabel: 'Pallava 7th–8th C. CE · Vijayanagara Expansions 16th C. CE',
    summary:
      'Ancient capital of the Pallavas and one of South India’s foremost centres of temple architecture, scholarship, and silk-weaving—spanning Rajasimha’s 8th-century sandstone Kailasanathar Temple and Vijayanagara’s 59-metre Ekambareswarar Rajagopuram.',
    overview:
      'Praised in the post-Sangam epic Manimekalai and visited by Chinese scholar Xuanzang in the 7th century CE, Kanchipuram preserves side-by-side monuments from over a millennium of South Indian architectural evolution.',
    significance:
      'Offers an unmatched stratigraphic contrast in a single city: intimate Pallava sandstone craftsmanship with 58 peripheral shrine cells alongside towering 16th-century Vijayanagara gateway towers.',
    architecture:
      'Kailasanathar Temple (c. 700–728 CE) exemplifies early Dravidian sandstone architecture with lion-pilasters and intact wall painting fragments; Ekambareswarar Temple reflects later Chola and Vijayanagara monumentalization with an 11-tiered southern Rajagopuram.',
    monuments: [
      {
        id: 'kailasanathar-temple',
        name: 'Kailasanathar Sandstone Temple',
        description:
          'Oldest surviving structural temple in Kanchipuram, built in fine pale sandstone by Narasimhavarman II (Rajasimha) with an enclosure ring of 58 sculpted sub-shrines.',
        evidence: 'documented',
        era: 'Pallava',
        coordinates: [12.8422, 79.6897],
        sourceNote: 'Rajasimha Pallava Grantha inscriptions & ASI Kanchipuram records',
      },
      {
        id: 'ekambareswarar-rajagopuram',
        name: 'Ekambareswarar Temple & Vijayanagara Rajagopuram',
        description:
          'Ancient Shiva shrine expanded under the Cholas and crowned in 1509 CE by Krishnadevaraya’s 59-metre, 11-tiered southern Rajagopuram.',
        evidence: 'documented',
        era: 'Vijayanagara',
        coordinates: [12.8475, 79.6998],
        sourceNote: 'Krishnadevaraya Kanchi epigraphs & extant Rajagopuram',
      },
      {
        id: 'kanchi-weaver-quarters',
        name: 'Historic Silk-Weaver Guild Quarters',
        description:
          'Traditional handloom weaving streets clustering around temple precincts; while the guild tradition is historically attested, ancient stall footprints are speculative.',
        evidence: 'speculative',
        era: 'Nayak',
        coordinates: [12.839, 79.702],
        sourceNote: 'Historic Kanchipuram guild topography & temple records',
      },
    ],
    timeline: [
      {
        era: 'Sangam',
        years: 'c. 2nd – 3rd C. CE',
        event: 'Early Kanchi (Kacci) celebrated as a major learning and Buddhist centre in Manimekalai.',
      },
      {
        era: 'Pallava',
        years: 'c. 700 – 728 CE',
        event: 'Rajasimha Pallava constructs the sandstone Kailasanathar Temple with 58 sub-shrines.',
      },
      {
        era: 'Imperial Chola',
        years: '10th – 12th C. CE',
        event: 'Kanchipuram integrates into the Chola empire with endowments to Ekambareswarar and Varadaraja temples.',
      },
      {
        era: 'Vijayanagara',
        years: '1509 CE',
        event: 'Krishnadevaraya erects the towering 11-tiered southern Rajagopuram at Ekambareswarar.',
      },
    ],
    images: [
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/Kailasanathar_Temple._Kanchipuram%2C_TamilNadu.jpg/1280px-Kailasanathar_Temple._Kanchipuram%2C_TamilNadu.jpg',
        alt: 'Sandstone Pallava vimana and enclosure walls of Kailasanathar Temple in Kanchipuram',
        caption: 'Kailasanathar sandstone temple built by Rajasimha Pallava (c. 700–728 CE).',
        credit: 'Sai Subramanian / Wikimedia Commons',
        licence: 'CC BY-SA 3.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Kailasanathar_Temple._Kanchipuram,_TamilNadu.jpg',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/24/Kailasanathar_Temple.jpg/1280px-Kailasanathar_Temple.jpg',
        alt: 'Sculpted Pallava lion pilasters and sandstone vimana at Kailasanathar Temple, Kanchipuram',
        caption: 'Pallava lion-pilasters and peripheral sub-shrines of Kailasanathar Temple.',
        credit: 'Keshav Mukund Kandhadai / Wikimedia Commons',
        licence: 'CC BY 2.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Kailasanathar_Temple.jpg',
      },
      {
        src: null,
        neededSubject: 'Ekambareswarar Temple southern 11-tiered Vijayanagara Rajagopuram in Kanchipuram',
        alt: 'Photograph needed: Ekambareswarar Rajagopuram in Kanchipuram',
        caption: 'Ekambareswarar 59 m Rajagopuram (photograph needed).',
        credit: 'Pending archival upload',
        licence: 'Not yet supplied',
        sourceUrl: '',
      },
    ],
    sources: [
      {
        title: 'Archaeological Survey of India — Kailasanathar Temple, Kanchipuram',
        url: 'https://asi.nic.in/',
      },
      {
        title: 'Encyclopaedia Britannica — Kanchipuram Historic Architecture',
        url: 'https://www.britannica.com/place/Kanchipuram',
      },
    ],
    quickPrompts: [
      'How does Kailasanathar Temple differ architecturally from Ekambareswarar’s Rajagopuram?',
      'What role did Kanchipuram play as a centre of learning under the Pallavas?',
      'Why does Kailasanathar have 58 peripheral shrine cells around its courtyard?',
    ],
  },
];

export const HERO_PHOTO = {
  src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/Shore_Temple_Mahabalipuram.jpg/1280px-Shore_Temple_Mahabalipuram.jpg',
  alt: 'Pallava Shore Temple overlooking the Bay of Bengal at Mahabalipuram, Tamil Nadu',
  caption: 'Shore Temple at Mahabalipuram (c. 700–728 CE) — Mkamath1976 / Wikimedia Commons (CC BY-SA 3.0)',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:Shore_Temple_Mahabalipuram.jpg',
};

export function getLocationById(id: LocationId | string): LocationEntry {
  return LOCATIONS.find((loc) => loc.id === id) ?? LOCATIONS[0];
}

export function getEraColor(era: EraName): string {
  return GLOBAL_TIMELINE_ERAS.find((e) => e.id === era)?.color ?? '#D6AD60';
}

export function getPeriodPhotos(era: EraName): PhotoEntry[] {
  const pick = (locId: LocationId, idx: number): PhotoEntry | null => {
    const loc = LOCATIONS.find((l) => l.id === locId);
    const img = loc?.images[idx];
    return img && img.src ? img : null;
  };

  let list: Array<PhotoEntry | null> = [];
  if (era === 'Sangam') {
    list = [pick('keeladi', 0), pick('keeladi', 1), pick('poompuhar', 1)];
  } else if (era === 'Pallava') {
    list = [pick('mahabalipuram', 0), pick('kanchipuram', 0), pick('poompuhar', 0)];
  } else if (era === 'Imperial Chola') {
    list = [pick('thanjavur', 0), pick('gangaikonda-cholapuram', 0), pick('thanjavur', 1)];
  } else if (era === 'Pandya') {
    list = [pick('madurai', 1)];
  } else if (era === 'Vijayanagara') {
    list = [pick('hampi', 0), pick('hampi', 1)];
  } else if (era === 'Nayak') {
    list = [pick('madurai', 0), pick('madurai', 1)];
  }
  return list.filter((p): p is PhotoEntry => p !== null);
}

export function computeEvidenceSummary(loc?: LocationEntry | null): Record<EvidenceLevel, number> {
  const targetMonuments = loc ? loc.monuments : LOCATIONS.flatMap((l) => l.monuments);
  return targetMonuments.reduce<Record<EvidenceLevel, number>>(
    (acc, m) => {
      acc[m.evidence] += 1;
      return acc;
    },
    { documented: 0, estimated: 0, speculative: 0 }
  );
}

export function getMissingPhotographsList(): Array<{ locationName: string; subject: string }> {
  const list: Array<{ locationName: string; subject: string }> = [];
  for (const loc of LOCATIONS) {
    for (const img of loc.images) {
      if (!img.src) {
        list.push({
          locationName: loc.name,
          subject: img.neededSubject ?? img.caption,
        });
      }
    }
  }
  return list;
}

export function searchLocalHistoricalData(
  query: string,
  activeLocation?: LocationEntry | null,
  activeEra?: EraName | null
): {
  reply: string;
  evidenceLevel: EvidenceLevel | 'mixed';
  sources: SourceEntry[];
} {
  const q = query.toLowerCase();
  const terms = q
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 2);

  const scoredLocations = LOCATIONS.map((loc) => {
    const haystack = [
      loc.name,
      loc.tamilName,
      loc.region,
      loc.type,
      loc.primaryEra,
      ...loc.eras,
      loc.summary,
      loc.overview,
      loc.significance,
      loc.architecture,
      ...loc.monuments.map((m) => `${m.name} ${m.description} ${m.sourceNote ?? ''}`),
      ...loc.timeline.map((t) => `${t.era} ${t.years} ${t.event}`),
    ]
      .join(' ')
      .toLowerCase();

    let score = loc.id === activeLocation?.id ? 3 : 0;
    for (const term of terms) {
      if (loc.name.toLowerCase().includes(term)) score += 5;
      else if (haystack.includes(term)) score += 2;
    }
    return { loc, score };
  }).sort((a, b) => b.score - a.score);

  const primaryLoc = scoredLocations[0]?.loc ?? activeLocation ?? LOCATIONS[0];
  const secondaryCandidate = scoredLocations[1];
  const matchedLocations: LocationEntry[] =
    secondaryCandidate && secondaryCandidate.score >= 5 && secondaryCandidate.loc.id !== primaryLoc.id
      ? [primaryLoc, secondaryCandidate.loc]
      : [primaryLoc];

  const matchedEras = GLOBAL_TIMELINE_ERAS.filter((era) => {
    const eraText = `${era.name} ${era.majorDynasties.join(' ')} ${era.overview}`.toLowerCase();
    return (
      terms.some((t) => era.name.toLowerCase().includes(t) || eraText.includes(t)) ||
      (activeEra ? era.id === activeEra : false)
    );
  }).slice(0, 2);

  const blocks: string[] = [];

  for (const loc of matchedLocations) {
    const matchedMonuments = loc.monuments.filter((m) =>
      terms.some((t) => `${m.name} ${m.description}`.toLowerCase().includes(t))
    );
    const displayMonuments =
      matchedMonuments.length > 0 ? matchedMonuments.slice(0, 3) : loc.monuments.slice(0, 2);

    blocks.push(
      `### ${loc.name} (${loc.periodLabel})`,
      loc.overview,
      `**Architectural Profile:** ${loc.architecture}`,
      `**Historical Significance:** ${loc.significance}`
    );

    if (displayMonuments.length > 0) {
      blocks.push(
        `**Key Monuments & Evidence Records:**\n${displayMonuments
          .map(
            (m) =>
              `- **${m.name}** (${m.evidence}): ${m.description}${m.sourceNote ? ` *Basis: ${m.sourceNote}.*` : ''}`
          )
          .join('\n')}`
      );
    }

    if (loc.timeline.length > 0) {
      blocks.push(
        `**Chronological Anchors:**\n${loc.timeline
          .slice(0, 3)
          .map((t) => `- **${t.era} (${t.years}):** ${t.event}`)
          .join('\n')}`
      );
    }
  }

  for (const era of matchedEras) {
    blocks.push(
      `### ${era.name} Period (${era.years})`,
      era.overview,
      `**Architectural Signature:** ${era.architecturalSignature}`
    );
  }

  const levels = new Set(
    matchedLocations.flatMap((l) => l.monuments.map((m) => m.evidence))
  );
  const evidenceLevel: EvidenceLevel | 'mixed' =
    levels.size === 1 ? Array.from(levels)[0] : 'mixed';

  const seenUrls = new Set<string>();
  const sources: SourceEntry[] = [];
  for (const src of [
    ...matchedLocations.flatMap((l) => l.sources),
    ...matchedEras.flatMap((e) => e.sources),
  ]) {
    if (!seenUrls.has(src.url)) {
      seenUrls.add(src.url);
      sources.push(src);
    }
  }

  return {
    reply: blocks.join('\n\n'),
    evidenceLevel,
    sources,
  };
}
