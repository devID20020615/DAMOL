export type GalleryCategory = 'All' | 'Pictorial' | 'Landscape' | 'Wildlife & Nature';

export interface CameraExif {
  camera: string;
  lens: string;
  focalLength: string;
  aperture: string;
  shutter: string;
  iso: string;
}

export interface ExhibitionPlate {
  id: string;
  plateNumber: string;
  title: string;
  category: Exclude<GalleryCategory, 'All'>;
  photographer: string;
  location: string;
  year: string;
  orientation: 'landscape' | 'portrait' | 'wide';
  imageSrc: string;
  alt: string;
  story: string;
  conservationNote: string;
  exif: CameraExif;
}

export interface MottoPillar {
  index: string;
  title: string;
  summary: string;
  detail: string;
}

export interface SocietyMilestone {
  value: number;
  suffix: string;
  label: string;
  context: string;
}

export interface ScheduleSession {
  id: string;
  day: 1 | 2;
  timeRange: string;
  title: string;
  format: string;
  lead: string;
  venue: string;
  summary: string;
  details: string;
  highlights: string[];
}

export const HERO_IMAGE = '/src/assets/images/hero_wetland_dawn_1796909649573.jpg';

export const EXHIBITION_PLATES: ExhibitionPlate[] = [
  {
    id: 'wetland-dawn',
    plateNumber: 'Plate 01',
    title: 'Urpad Beel at First Light',
    category: 'Landscape',
    photographer: 'Anirban Kalita',
    location: 'Urpad Beel, Goalpara',
    year: '2025',
    orientation: 'wide',
    imageSrc: '/src/assets/images/hero_wetland_dawn_1796909649573.jpg',
    alt: 'Misty sunrise over Urpad Beel wetlands in Goalpara with reeds in the foreground and an elephant silhouette near the distant treeline',
    story:
      'Recorded twenty minutes before sunrise during late winter, when shallow mist hangs motionless over Urpad Beel. A solitary bull elephant crossed the far reed bank just as the first band of amber light broke along the Garo foothill haze.',
    conservationNote:
      'Urpad Beel is one of Lower Assam’s vital freshwater wetlands, sustaining migratory waterbirds and seasonal elephant movement corridors.',
    exif: {
      camera: 'Nikon Z7 II',
      lens: 'NIKKOR Z 24-70mm f/2.8 S',
      focalLength: '52mm',
      aperture: 'f/5.6',
      shutter: '1/125s',
      iso: '400',
    },
  },
  {
    id: 'morning-ferry',
    plateNumber: 'Plate 02',
    title: 'Morning Ferry Across the Fog',
    category: 'Pictorial',
    photographer: 'Pranjal Rabha',
    location: 'Goalpara River Ghat, Brahmaputra',
    year: '2025',
    orientation: 'landscape',
    imageSrc: '/src/assets/images/exhibit_morning_ferry_1796909649928.jpg',
    alt: 'Wooden country ferry boat crossing the misty Brahmaputra river at dawn lit by a single warm lantern at the stern',
    story:
      'Before the first buses move along the highway, wooden country boats carry bicycles, produce, and commuters across the Brahmaputra channels. The single kerosene lantern cuts a warm arc through dense December river fog.',
    conservationNote:
      'Documents living riverine livelihoods shaped by the shifting sandbars and seasonal flood pulses of Lower Assam.',
    exif: {
      camera: 'Nikon Z6 III',
      lens: 'NIKKOR Z 35mm f/1.8 S',
      focalLength: '35mm',
      aperture: 'f/2.2',
      shutter: '1/160s',
      iso: '800',
    },
  },
  {
    id: 'market-hands',
    plateNumber: 'Plate 03',
    title: 'Earthen Lamps Before the Bazaar',
    category: 'Pictorial',
    photographer: 'Mousumi Nath',
    location: 'Dudhnoi Weekly Haat, Goalpara',
    year: '2024',
    orientation: 'portrait',
    imageSrc: '/src/assets/images/exhibit_market_hands_1796909653854.jpg',
    alt: 'Weathered hands of an Assamese potter arranging terracotta oil lamps on woven bamboo trays in warm morning sidelight',
    story:
      'Sunlight filtering through split-bamboo walls reveals the quiet rhythm of a veteran potter sorting sun-dried terracotta saki lamps before the morning crowd arrives at the weekly market.',
    conservationNote:
      'Celebrates local alluvial clay crafts that rely on clean riverbanks and multi-generational artisan traditions.',
    exif: {
      camera: 'Fujifilm X-T5',
      lens: 'XF 33mm f/1.4 R LM WR',
      focalLength: '33mm',
      aperture: 'f/2.0',
      shutter: '1/320s',
      iso: '320',
    },
  },
  {
    id: 'elephant-crossing',
    plateNumber: 'Plate 04',
    title: 'Corridor in Golden Grass',
    category: 'Wildlife & Nature',
    photographer: 'Benjamin Kaman',
    location: 'Krishnai Forest Edge, Goalpara',
    year: '2025',
    orientation: 'landscape',
    imageSrc: '/src/assets/images/exhibit_elephant_crossing_1796909653897.jpg',
    alt: 'Wild Asian elephant and calf walking calmly through tall golden reed grass along a forest corridor at dusk',
    story:
      'Observed from a safe ridge with a long telephoto lens as dusk settled over the tall kahuwa grass. The calf kept pace in the matriarch’s dust trail as they moved unhurriedly toward evening water.',
    conservationNote:
      'Protecting unobstructed dusk corridors between reserve forests and wetlands is essential for peaceful coexistence in Goalpara district.',
    exif: {
      camera: 'Nikon Z8',
      lens: 'NIKKOR Z 400mm f/4.5 VR S',
      focalLength: '400mm',
      aperture: 'f/4.5',
      shutter: '1/640s',
      iso: '1600',
    },
  },
  {
    id: 'paddy-mist',
    plateNumber: 'Plate 05',
    title: 'Paddy and Palms in Mist',
    category: 'Landscape',
    photographer: 'Dipankar Das',
    location: 'Agia Valley, Goalpara',
    year: '2024',
    orientation: 'portrait',
    imageSrc: '/src/assets/images/exhibit_paddy_mist_1796909653192.jpg',
    alt: 'Flooded paddy fields reflecting solitary betel-nut palms rising through soft golden morning mist',
    story:
      'After an overnight post-monsoon shower, low ground mist erased the distant treeline, turning narrow earthen bunds and betel-nut palms into an ink study reflected across shallow rainwater.',
    conservationNote:
      'Rain-fed paddy basins act as seasonal sponge landscapes that recharge groundwater and shelter amphibians.',
    exif: {
      camera: 'Sony A7R V',
      lens: 'FE 50mm f/1.4 GM',
      focalLength: '50mm',
      aperture: 'f/8.0',
      shutter: '1/200s',
      iso: '100',
    },
  },
  {
    id: 'hornbill-flight',
    plateNumber: 'Plate 06',
    title: 'Great Hornbill Above the Canopy',
    category: 'Wildlife & Nature',
    photographer: 'Rituraj Boro',
    location: 'Pancharatna Foothills, Goalpara',
    year: '2025',
    orientation: 'portrait',
    imageSrc: '/src/assets/images/exhibit_hornbill_flight_1796909654743.jpg',
    alt: 'Great Hornbill gliding with outstretched wings above misty subtropical forest canopy in warm morning light',
    story:
      'The heavy whoosh of wingbeats announces a Great Hornbill seconds before it clears the ridge mist. Captured during early fruiting season as the bird glided between old-growth fig trees.',
    conservationNote:
      'Large hornbills depend on mature hollow nesting trees and disperse seeds across kilometers of subtropical forest.',
    exif: {
      camera: 'Nikon Z8',
      lens: 'NIKKOR Z 180-600mm f/5.6-6.3 VR',
      focalLength: '520mm',
      aperture: 'f/6.3',
      shutter: '1/2500s',
      iso: '1250',
    },
  },
];

export const MOTTO_PILLARS: MottoPillar[] = [
  {
    index: '01',
    title: 'Observe',
    summary:
      'Photographers walk the wetlands, rivers, and villages of Northeast India and look with patience.',
    detail:
      'Before a shutter clicks, there is quiet fieldwork—returning to the same riverbank at dawn, learning seasonal wind and bird flight paths, and listening to the people who live alongside the land.',
  },
  {
    index: '02',
    title: 'Conserve',
    summary:
      'Every frame becomes a public record of habitats worth defending before they disappear.',
    detail:
      'From Goalpara’s freshwater beels to shared forest edges, our exhibitions spark local conversations around wetland restoration, native birdlife, and calmer coexistence between villages and wild elephants.',
  },
  {
    index: '03',
    title: 'Promote',
    summary:
      'Emerging student photographers hang side by side with seasoned voices from across the region.',
    detail:
      'DAMOL opens gallery walls without gatekeeping—giving first-time exhibitors the same archival framing, lighting, and mentorship as veteran documentary photographers.',
  },
];

export const SOCIETY_MILESTONES: SocietyMilestone[] = [
  {
    value: 2019,
    suffix: '',
    label: 'Society founded',
    context: 'Established September 15 in Goalpara, Assam',
  },
  {
    value: 100,
    suffix: '+',
    label: 'Curated prints',
    context: 'Hung across Pictorial, Landscape, and Wildlife',
  },
  {
    value: 7,
    suffix: 'th',
    label: 'Annual edition',
    context: 'Seven years of uninterrupted regional exhibitions',
  },
  {
    value: 2,
    suffix: '',
    label: 'Days of festival',
    context: 'Gallery viewing, technical labs, and live music',
  },
];

export const FESTIVAL_SCHEDULE: ScheduleSession[] = [
  {
    id: 'd1-inauguration',
    day: 1,
    timeRange: '10:00 – 11:15',
    title: 'Inauguration and Opening Gallery Walk',
    format: 'Opening ceremony',
    lead: 'Goalpara Photographic Society & District Guests',
    venue: 'Main Exhibition Hall',
    summary:
      'Formal opening of the seventh edition followed by a guided walkthrough of all three exhibition sections.',
    details:
      'Meet the curatorial team and exhibiting photographers as the lights come up on more than 100 prints from across Assam and Northeast India. Visitors receive printed gallery guides at the foyer.',
    highlights: [
      'Ribbon ceremony and brief keynote on wetland documentation',
      'Curator-led tour across Pictorial, Landscape, and Wildlife walls',
      'Open entry for families, students, and visiting camera clubs',
    ],
  },
  {
    id: 'd1-fieldcraft',
    day: 1,
    timeRange: '12:00 – 14:00',
    title: 'Technical Workshop: Light, Metering & Ethical Fieldcraft',
    format: 'Technical workshop',
    lead: 'Senior Fellows, Goalpara Photographic Society',
    venue: 'Seminar Studio',
    summary:
      'Practical instruction on pre-dawn exposure, reading wetland mist, and non-intrusive wildlife distance.',
    details:
      'Built for both newcomers learning manual exposure and working photographers refining consistency in low morning light. Bring your camera body for live histogram and metering critiques.',
    highlights: [
      'Balancing highlight recovery in golden-hour wetland reflections',
      'Field ethics around nesting birds and elephant corridors',
      'Interactive Q&A and raw-file editing breakdown',
    ],
  },
  {
    id: 'd1-nikon-demo',
    day: 1,
    timeRange: '15:00 – 17:00',
    title: 'Hands-On Gear Demonstration with Nikon',
    format: 'Gear demonstration',
    lead: 'Nikon Technical Specialists',
    venue: 'Courtyard Touch & Try Zone',
    summary:
      'Test mirrorless bodies, super-telephoto lenses, and fast autofocus tracking in real lighting conditions.',
    details:
      'Get direct hands-on time with current Nikon Z-series mirrorless cameras and wildlife telephoto primes. Specialists will assist with custom button mapping, subject detection settings, and sensor care.',
    highlights: [
      'Side-by-side trials of 180-600mm and prime telephoto glass',
      'Subject-detection autofocus calibration for birds in flight',
      'Complimentary quick check-up tips for visiting camera owners',
    ],
  },
  {
    id: 'd1-evening-music',
    day: 1,
    timeRange: '18:00 – 20:00',
    title: 'Acoustic Folk & River Songs Evening',
    format: 'Live evening music',
    lead: 'Goalpara Folk Ensemble & Local Acoustic Artists',
    venue: 'Open Lawn Stage',
    summary:
      'Unwind after a day in the gallery with traditional Goalpariya Lokageet and acoustic sets under lantern light.',
    details:
      'Photography meets the living musical heritage of Goalpara. The evening programme gathers exhibitors, students, and neighbours for live dotara, flute, and folk vocals celebrating the river and forests.',
    highlights: [
      'Traditional Goalpariya folk repertoire celebrating river life',
      'Informal photographer meet-and-greet during intermission',
      'Open seating on the cultural hall lawn',
    ],
  },
  {
    id: 'd2-student-webinar',
    day: 2,
    timeRange: '10:30 – 12:00',
    title: 'Student Photography Webinar & Portfolio Review',
    format: 'Student webinar',
    lead: 'GPS Youth Mentorship Desk (Hybrid Live)',
    venue: 'Seminar Studio & Online Stream',
    summary:
      'An introductory session welcoming school and college students across Assam into documentary photography.',
    details:
      'Broadcast live for remote colleges while hosting local students in person. Mentors walk through visual storytelling with entry-level cameras or smartphones and review submitted student portfolios.',
    highlights: [
      'How to build a cohesive five-photo story in your own neighbourhood',
      'Live constructive critique of student submissions',
      'Pathways to join Goalpara Photographic Society field walks',
    ],
  },
  {
    id: 'd2-conservation-talk',
    day: 2,
    timeRange: '13:30 – 15:00',
    title: 'Shared Ground: Documenting Human–Elephant Coexistence',
    format: 'Conservation dialogue',
    lead: 'Field Naturalists & Wildlife Photographers',
    venue: 'Main Exhibition Hall',
    summary:
      'Stories behind the wildlife frames and how visual archives help communities and conservation groups.',
    details:
      'An honest discussion on photographing sensitive wildlife corridors without causing disturbance, and how exhibition prints have been used in local school awareness drives across Goalpara district.',
    highlights: [
      'Case studies from Urpad Beel and Krishnai forest corridors',
      'Turning personal field logs into community conservation records',
      'Open floor conversation with local residents and forest staff',
    ],
  },
  {
    id: 'd2-print-clinic',
    day: 2,
    timeRange: '15:30 – 17:00',
    title: 'From Screen to Wall: Fine-Art Print & Matting Clinic',
    format: 'Technical workshop',
    lead: 'Exhibition Curation Committee',
    venue: 'Print Archival Desk',
    summary:
      'Learn color calibration, archival paper selection, and museum matting techniques used for DAMOL prints.',
    details:
      'Understand why an image looks different on cotton rag paper versus a backlit display. Walk through soft-proofing, border proportions, and archival mounting for future exhibition submissions.',
    highlights: [
      'Comparing matte cotton rag and baryta exhibition papers',
      'Preparing color profiles before sending files to print labs',
      'Guidance for submitting work to future editions of DAMOL',
    ],
  },
  {
    id: 'd2-closing-music',
    day: 2,
    timeRange: '17:30 – 19:30',
    title: 'Closing Felicitations & Live Ensemble Finale',
    format: 'Live evening music',
    lead: 'Goalpara Photographic Society & Visiting Musicians',
    venue: 'Open Lawn Stage',
    summary:
      'Honouring participating photographers and volunteers, followed by a celebratory closing musical set.',
    details:
      'We close DAMOL 7.0 by thanking every exhibitor, student volunteer, and partner who brought the exhibition to life, culminating in a warm evening concert before the gallery doors close.',
    highlights: [
      'Certificates of participation for exhibiting photographers',
      'Announcement of upcoming seasonal photo walks in Goalpara',
      'Closing live musical performance at twilight',
    ],
  },
];

export const COMMUNITY_LINKS = {
  facebook: 'https://www.facebook.com/groups/979776889025757/',
  youtube: 'https://www.youtube.com/channel/UCsmD1Uo1S9NsDRE-KkqdcbA/about',
};
