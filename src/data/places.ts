import type { HomeLandmark, Island, Province, ProvinceId, Town } from '../types';

export const PROVINCES: Record<ProvinceId, Province> = {
  batanes: {
    name: 'Batanes',
    about: 'Rolling pasture, stone houses and boat rides between three inhabited islands.',
    art: 'basco',
    color: '#7cc0c4',
  },
  cagayan: {
    name: 'Cagayan',
    about: 'Caves and brick churches along the river, then open sea at the top of Luzon.',
    art: 'cave',
    color: '#f3b95f',
  },
  isabela: {
    name: 'Isabela',
    about: 'Old churches in the valley and a wild Pacific coast behind the Sierra Madre.',
    art: 'tumauini',
    color: '#a5c56b',
  },
  'nueva-vizcaya': {
    name: 'Nueva Vizcaya',
    about: 'The mountain gateway where the road from Manila enters the valley.',
    art: 'pass',
    color: '#ee9f9d',
  },
  quirino: {
    name: 'Quirino',
    about: 'Forest, limestone and the cold headwaters of the Cagayan River.',
    art: 'rapids',
    color: '#b99ccb',
  },
};

export const PROVINCE_IDS = Object.keys(PROVINCES) as ProvinceId[];

/**
 * Every town in the diary. To add one, copy a block, give it a new id, and pick a drawing from
 * art/landmarks.ts. The name (or mapName) must match a town in data/map-outlines.json.
 */
export const TOWNS: Town[] = [
  // Batanes
  {
    id: 'basco',
    province: 'batanes',
    name: 'Basco',
    landmark: 'Basco Lighthouse',
    art: 'basco',
    about:
      'The round white tower on Naidi Hills looks out over the West Philippine Sea. People climb up here to catch the sunset.',
    source:
      'https://thepoortraveler.net/2014/03/south-batan-tour-guide-rates-mahatao-ivana-batanes-philippines/amp',
  },
  {
    id: 'mahatao',
    province: 'batanes',
    name: 'Mahatao',
    landmark: 'Racuh a Payaman',
    art: 'hills',
    about:
      'The name means “big pasture”, and cows really do own the view. Many visitors know it as Marlboro Country.',
    source: 'https://benjielayug.com/category/provinces/page/5',
  },
  {
    id: 'uyugan',
    province: 'batanes',
    name: 'Uyugan',
    landmark: 'Alapad Rock Formation',
    art: 'alapad',
    about:
      'The coastal road squeezes past tall, tilted rock at Imnajbu Point, with the Pacific right beside it.',
    source:
      'https://thepoortraveler.net/2014/03/south-batan-tour-guide-rates-mahatao-ivana-batanes-philippines/amp',
  },
  {
    id: 'ivana',
    province: 'batanes',
    name: 'Ivana',
    landmark: 'Honesty Coffee Shop',
    art: 'kubo',
    about:
      'Nobody is behind the counter. Take your coffee, write it down and leave the payment. It sits near the port where boats leave for Sabtang.',
    source:
      'https://thepoortraveler.net/2014/03/south-batan-tour-guide-rates-mahatao-ivana-batanes-philippines/amp',
  },
  {
    id: 'sabtang',
    province: 'batanes',
    name: 'Sabtang',
    landmark: 'Chavayan stone houses',
    art: 'stonehouse',
    about:
      'Thick stone walls and deep cogon roofs, built to stand up to typhoons. Savidug village on the same island has them too.',
    source: 'https://uk.trip.com/moments/basco-14667/',
  },
  {
    id: 'itbayat',
    province: 'batanes',
    name: 'Itbayat',
    landmark: 'Torongan Cave',
    art: 'torongan',
    about:
      'A sea cave linked to some of the earliest Austronesian arrivals. The ferry from Batan takes about four hours and depends on the weather.',
    source: 'https://uk.trip.com/moments/basco-14667/',
  },

  // Cagayan
  {
    id: 'claveria',
    province: 'cagayan',
    name: 'Claveria',
    landmark: 'Lakay-Lakay rocks',
    art: 'lakay',
    about:
      'Two sea rocks named lakay and baket, old man and old woman. Fishermen look to the lakay as the guardian of the town.',
    source: 'https://www.slideshare.net/slideshow/region-ii-cagayan-valley-37665315/37665315',
  },
  {
    id: 'calayan',
    province: 'cagayan',
    name: 'Calayan',
    landmark: 'Calayan Island',
    art: 'island',
    about: 'Green hills and quiet coves in the Babuyan group, out in the channel north of Luzon.',
    source: 'https://www.slideshare.net/slideshow/region-ii-cagayan-valley-37665315/37665315',
  },
  {
    id: 'santa-ana',
    province: 'cagayan',
    name: 'Santa Ana',
    landmark: 'Cape Engaño Lighthouse',
    art: 'engano',
    about:
      'A Spanish-era lighthouse from 1892 on Palaui Island. You reach it by boat, then a climb, with the Pacific on one side.',
    source: 'https://www.traveloka.com/en-ph/hotel/philippines/region/cagayan-10008974',
  },
  {
    id: 'camalaniugan',
    province: 'cagayan',
    name: 'Camalaniugan',
    landmark: 'Santa Maria Bell',
    art: 'bell',
    about: 'A church bell from the 1590s, counted as the oldest in the Philippines.',
    source: 'https://en.wikivoyage.org/wiki/Cagayan',
  },
  {
    id: 'baggao',
    province: 'cagayan',
    name: 'Baggao',
    landmark: 'Blue Water Falls',
    art: 'falls',
    about:
      'Turquoise pools and cascades deep in the Baggao forest. The same area has a cave system and Lipit Canyon.',
    source: 'https://www.pressreader.com/philippines/the-philippine-star/20240322/282321094996366',
  },
  {
    id: 'iguig',
    province: 'cagayan',
    name: 'Iguig',
    landmark: 'Calvary Hills',
    art: 'calvary',
    about:
      'Fourteen Stations of the Cross in larger-than-life statues, spread over 11 hectares of rolling hills above the Cagayan River.',
    source: 'https://en.wikivoyage.org/wiki/Cagayan',
  },
  {
    id: 'penablanca',
    province: 'cagayan',
    name: 'Peñablanca',
    landmark: 'Callao Cave',
    art: 'cave',
    about:
      'Seven chambers, with light falling through the ceiling onto a small chapel. Stay for the sunset boat ride on the Pinacanauan River.',
    source: 'https://guides.travel.sygic.com/production/en/Cagayan',
  },
  {
    id: 'tuguegarao',
    province: 'cagayan',
    name: 'Tuguegarao',
    mapName: 'Tuguegarao City',
    landmark: 'St. Peter Metropolitan Cathedral',
    art: 'brick',
    about:
      'The big red-brick cathedral in the center of the regional capital, and an easy first stop in the city.',
  },
  {
    id: 'piat',
    province: 'cagayan',
    name: 'Piat',
    landmark: 'Basilica of Our Lady of Piat',
    art: 'basilica',
    about: 'Home of the patroness of Cagayan Valley. Pilgrims come here from all over the north.',
    source: 'https://en.wikivoyage.org/wiki/Cagayan',
  },

  // Isabela
  {
    id: 'maconacon',
    province: 'isabela',
    name: 'Maconacon',
    landmark: 'Maconacon Falls',
    art: 'falls2',
    about:
      'A waterfall on the far side of the Sierra Madre, in a coastal town that also has a well-known hanging bridge.',
    source:
      'https://provinceofisabela.ph/index.php/tourism/attractions-and-tourist-destinations?showall=1',
  },
  {
    id: 'palanan',
    province: 'isabela',
    name: 'Palanan',
    landmark: 'Aguinaldo Shrine',
    art: 'aguinaldo',
    about: 'Marks where General Emilio Aguinaldo was captured by American forces in 1901.',
    source: 'https://www.slideshare.net/slideshow/region-ii-cagayan-valley-37665315/37665315',
  },
  {
    id: 'dinapigue',
    province: 'isabela',
    name: 'Dinapigue',
    landmark: 'Bonsai forest',
    art: 'bonsai',
    about:
      'Naturally stunted trees along the Sierra Madre. The usual way in is from Aurora, not from the valley.',
    source: 'https://en.wikivoyage.org/wiki/Isabela_(province)',
  },
  {
    id: 'san-pablo',
    province: 'isabela',
    name: 'San Pablo',
    landmark: 'San Pablo de Cabigan Church',
    art: 'ruins',
    about:
      'The oldest church in Isabela. War bombing and an earthquake left it in ruins, but its bell tower is the tallest in the valley.',
    source: 'https://lifestyle.inquirer.net/?p=174837',
  },
  {
    id: 'tumauini',
    province: 'isabela',
    name: 'Tumauini',
    landmark: 'St. Matthias Church',
    art: 'tumauini',
    about:
      'Look closely at the walls: the decoration is baked clay. The round bell tower is the part everyone photographs.',
    source: 'https://www.slideshare.net/slideshow/region-ii-cagayan-valley-37665315/37665315',
  },
  {
    id: 'ilagan',
    province: 'isabela',
    name: 'Ilagan',
    mapName: 'City of Ilagan',
    landmark: 'Ilagan Japanese Tunnel',
    art: 'tunnel',
    about:
      'About 40 meters of war tunnel in Barangay Santo Tomas, once part of a Japanese military base.',
    source: 'https://wikipedia.com/wiki/Ilagan_Japanese_Tunnel',
  },
  {
    id: 'alicia',
    province: 'isabela',
    name: 'Alicia',
    landmark: 'Our Lady of Atocha Church',
    art: 'alicia',
    about: 'A brick Spanish-era church with a cylindrical bell tower and a matching brick fence.',
    source:
      'https://provinceofisabela.ph/index.php/tourism/attractions-and-tourist-destinations?showall=1',
  },
  {
    id: 'ramon',
    province: 'isabela',
    name: 'Ramon',
    landmark: 'Magat Dam',
    art: 'dam',
    about:
      'A huge dam and reservoir on the Magat River, right by the Ifugao boundary. The reservoir view is the reason to stop.',
    source:
      'https://provinceofisabela.ph/index.php/tourism/attractions-and-tourist-destinations?showall=1',
  },
  {
    id: 'santiago',
    province: 'isabela',
    name: 'Santiago',
    mapName: 'City of Santiago',
    landmark: 'La Salette Shrine',
    art: 'shrine',
    about: 'On Balintocatoc Hill, the highest point in the city.',
    source: 'https://lifestyle.inquirer.net/?p=174837',
  },

  // Nueva Vizcaya
  {
    id: 'diadi',
    province: 'nueva-vizcaya',
    name: 'Diadi',
    landmark: 'Lower Magat Eco-Tourism Park',
    art: 'park',
    about: 'More than 1,120 hectares by the lower Magat River, with boating, swimming and camping.',
    source: 'https://digitaledition.manilatimes.net/article/281715503233799',
  },
  {
    id: 'quezon',
    province: 'nueva-vizcaya',
    name: 'Quezon',
    landmark: 'Lintungan Falls',
    art: 'falls3',
    about: 'A waterfall stop in the quiet town of Quezon.',
    source: 'https://digitaledition.manilatimes.net/article/281715503233799',
  },
  {
    id: 'kasibu',
    province: 'nueva-vizcaya',
    name: 'Kasibu',
    landmark: 'Capisaan Cave',
    art: 'capisaan',
    about:
      'One of the longest cave systems in the country at more than four kilometers, with an underground river inside.',
    source:
      'https://www.gmanetwork.com/news/lifestyle/travel/781370/5-fun-things-to-do-in-nueva-vizcaya-this-summer/story',
  },
  {
    id: 'ambaguio',
    province: 'nueva-vizcaya',
    name: 'Ambaguio',
    landmark: 'Gulon Peak',
    art: 'peak',
    about: 'A mountain hike above the valley in Ambaguio.',
    source: 'https://digitaledition.manilatimes.net/article/281715503233799',
  },
  {
    id: 'bayombong',
    province: 'nueva-vizcaya',
    name: 'Bayombong',
    landmark: 'Saint Dominic Cathedral',
    art: 'dominic',
    about: 'The main church of Bayombong, the provincial capital.',
    source: 'https://uk.trip.com//travel-guide/destination/nueva-vizcaya-1474543',
  },
  {
    id: 'bambang',
    province: 'nueva-vizcaya',
    name: 'Bambang',
    landmark: 'Salinas Salt Springs',
    art: 'salt',
    about:
      'White salt built up on a hillside by a natural spring. What you see today is what remains of it.',
    source: 'https://digitaledition.manilatimes.net/article/281715503233799',
  },
  {
    id: 'dupax-del-sur',
    province: 'nueva-vizcaya',
    name: 'Dupax del Sur',
    landmark: 'San Vicente Ferrer Church',
    art: 'dupax',
    about:
      'An 18th-century brick church in a slow old town, with the Dampol Bridge from 1818 nearby.',
    source: 'https://digitaledition.manilatimes.net/article/281715503233799',
  },
  {
    id: 'santa-fe',
    province: 'nueva-vizcaya',
    name: 'Santa Fe',
    landmark: 'Balete Pass',
    art: 'pass',
    about:
      'Also called Dalton Pass: the zigzag road into Cagayan Valley, and the scene of a three-month battle in World War II.',
    source: 'https://plus.inquirer.net/?p=279326',
  },

  // Quirino
  {
    id: 'diffun',
    province: 'quirino',
    name: 'Diffun',
    landmark: 'Ganano Falls',
    art: 'falls',
    about: 'A drop of around 100 feet, reached by about an hour of trekking with river crossings.',
    source: 'https://www.taraletsanywhere.com/travel-guide-quirino-province',
  },
  {
    id: 'cabarroguis',
    province: 'quirino',
    name: 'Cabarroguis',
    landmark: 'Tucod Falls',
    art: 'falls2',
    about: 'A waterfall with cool pools to dip in, in the provincial capital’s own backyard.',
    source: 'https://businessmirror.com.ph/quirino-the-lily-of-cagayan-valley/',
  },
  {
    id: 'aglipay',
    province: 'quirino',
    name: 'Aglipay',
    landmark: 'Aglipay Caves',
    art: 'aglipay',
    about:
      'A group of limestone caves about ten kilometers from the capital. Some passages are wet, so wear shoes with grip.',
    source: 'https://www.windowseat.ph/quirino-province-philippines-things-to-do/2/',
  },
  {
    id: 'maddela',
    province: 'quirino',
    name: 'Maddela',
    landmark: 'Governor’s Rapids',
    art: 'rapids',
    about: 'A two-hour river cruise between tall limestone walls on the Cagayan River.',
    source: 'https://businessmirror.com.ph/quirino-the-lily-of-cagayan-valley/',
  },
  {
    id: 'nagtipunan',
    province: 'quirino',
    name: 'Nagtipunan',
    landmark: 'Siitan River',
    art: 'siitan',
    about: 'Ride a dugout canoe past Bimmapor, a rock shaped like the stern of a sinking ship.',
    source: 'https://www.windowseat.ph/quirino-province-philippines-things-to-do/2/',
  },
];

/** The landmarks that pop up on the whole map */
export const HOME_LANDMARKS: HomeLandmark[] = [
  {
    name: 'Basco Lighthouse',
    place: 'Batanes',
    longitude: 121.96,
    latitude: 20.4,
    art: 'basco',
    island: 0,
  },
  {
    name: 'Calle Crisologo',
    place: 'Vigan',
    longitude: 120.35,
    latitude: 17.6,
    art: 'vigan',
    island: 0,
  },
  {
    name: 'Banaue Rice Terraces',
    place: 'Ifugao',
    longitude: 121.05,
    latitude: 16.5,
    art: 'terraces',
    island: 0,
  },
  {
    name: 'Mayon Volcano',
    place: 'Albay',
    longitude: 123.6,
    latitude: 13.35,
    art: 'volcano',
    island: 0,
  },
  { name: 'El Nido', place: 'Palawan', longitude: 119.4, latitude: 11.1, art: 'cove', island: 0 },
  { name: 'Boracay', place: 'Aklan', longitude: 121.9, latitude: 12.0, art: 'island', island: 1 },
  {
    name: 'Magellan’s Cross',
    place: 'Cebu',
    longitude: 123.45,
    latitude: 10.9,
    art: 'cross',
    island: 1,
  },
  {
    name: 'Chocolate Hills',
    place: 'Bohol',
    longitude: 124.2,
    latitude: 9.75,
    art: 'choc',
    island: 1,
  },
  {
    name: 'San Juanico Bridge',
    place: 'Samar and Leyte',
    longitude: 124.95,
    latitude: 11.55,
    art: 'bridge',
    island: 1,
  },
  {
    name: 'Siargao',
    place: 'Surigao del Norte',
    longitude: 126.1,
    latitude: 9.8,
    art: 'surf',
    island: 2,
  },
  {
    name: 'Sunken Cemetery',
    place: 'Camiguin',
    longitude: 124.85,
    latitude: 9.05,
    art: 'sunken',
    island: 2,
  },
  { name: 'Mount Apo', place: 'Davao', longitude: 125.4, latitude: 7.15, art: 'peak', island: 2 },
  {
    name: 'Lake Sebu Falls',
    place: 'South Cotabato',
    longitude: 124.4,
    latitude: 6.25,
    art: 'falls',
    island: 2,
  },
  {
    name: 'Vinta boats',
    place: 'Zamboanga',
    longitude: 122.2,
    latitude: 7.3,
    art: 'vinta',
    island: 2,
  },
];

/** The map is cut into these three pieces */
export const ISLANDS: Island[] = [
  { id: 'luzon', name: 'Luzon', color: '#a5c56b', longitude: 118.35, latitude: 15.4 },
  { id: 'visayas', name: 'Visayas', color: '#f3b95f', longitude: 126.1, latitude: 12.95 },
  { id: 'mindanao', name: 'Mindanao', color: '#ee9f9d', longitude: 120.15, latitude: 8.75 },
];

export const isProvinceId = (id: string): id is ProvinceId => Object.hasOwn(PROVINCES, id);
export const findTown = (id: string): Town | undefined => TOWNS.find((town) => town.id === id);
export const townsIn = (province: ProvinceId): Town[] =>
  TOWNS.filter((town) => town.province === province);
