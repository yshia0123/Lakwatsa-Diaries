/* ---------- places: add a town by adding one line ---------- */
const PROV={
 batanes:['Batanes','Rolling pasture, stone houses and boat rides between three inhabited islands.','basco',[-18,130]],
 cagayan:['Cagayan','Caves and brick churches along the river, then open sea at the top of Luzon.','cave',[270,470]],
 isabela:['Isabela','Old churches in the valley and a wild Pacific coast behind the Sierra Madre.','tumauini',[330,700]],
 'nueva-vizcaya':['Nueva Vizcaya','The mountain gateway where the road from Manila enters the valley.','pass',[95,860]],
 quirino:['Quirino','Forest, limestone and the cold headwaters of the Cagayan River.','rapids',[262,880]]};
const S={wv:'https://en.wikivoyage.org/wiki/Cagayan',tpt:'https://thepoortraveler.net/2014/03/south-batan-tour-guide-rates-mahatao-ivana-batanes-philippines/amp',bl:'https://benjielayug.com/category/provinces/page/5',trip:'https://uk.trip.com/moments/basco-14667/',tl:'https://www.traveloka.com/en-ph/hotel/philippines/region/cagayan-10008974',star:'https://www.pressreader.com/philippines/the-philippine-star/20240322/282321094996366',isa:'https://provinceofisabela.ph/index.php/tourism/attractions-and-tourist-destinations?showall=1',inq:'https://lifestyle.inquirer.net/?p=174837',mb:'https://mb.com.ph/2023/3/29/Have-you-ever-been-to-Isabela',jt:'https://wikipedia.com/wiki/Ilagan_Japanese_Tunnel',ss:'https://www.slideshare.net/slideshow/region-ii-cagayan-valley-37665315/37665315',wvi:'https://en.wikivoyage.org/wiki/Isabela_(province)',mt:'https://digitaledition.manilatimes.net/article/281715503233799',gma:'https://www.gmanetwork.com/news/lifestyle/travel/781370/5-fun-things-to-do-in-nueva-vizcaya-this-summer/story',pi:'https://plus.inquirer.net/?p=279326',ph:'https://philstar.com/travel-and-tourism/150129/nueva-vizcaya-ideal-stopover-north',bm:'https://businessmirror.com.ph/quirino-the-lily-of-cagayan-valley/',ws:'https://www.windowseat.ph/quirino-province-philippines-things-to-do/2/',tara:'https://www.taraletsanywhere.com/travel-guide-quirino-province',tr2:'https://uk.trip.com//travel-guide/destination/nueva-vizcaya-1474543',cag:'https://guides.travel.sygic.com/production/en/Cagayan'};
/* id | province | town on the map | town label | landmark | drawing | text | source */
const STOPS=[
['basco','batanes','Basco','Basco','Basco Lighthouse','basco','The round white tower on Naidi Hills looks out over the West Philippine Sea. People climb up here to catch the sunset.','tpt'],
['mahatao','batanes','Mahatao','Mahatao','Racuh a Payaman','hills','The name means “big pasture”, and cows really do own the view. Many visitors know it as Marlboro Country.','bl'],
['uyugan','batanes','Uyugan','Uyugan','Alapad Rock Formation','alapad','The coastal road squeezes past tall, tilted rock at Imnajbu Point, with the Pacific right beside it.','tpt'],
['ivana','batanes','Ivana','Ivana','Honesty Coffee Shop','kubo','Nobody is behind the counter. Take your coffee, write it down and leave the payment. It sits near the port where boats leave for Sabtang.','tpt'],
['sabtang','batanes','Sabtang','Sabtang','Chavayan stone houses','stonehouse','Thick stone walls and deep cogon roofs, built to stand up to typhoons. Savidug village on the same island has them too.','trip'],
['itbayat','batanes','Itbayat','Itbayat','Torongan Cave','torongan','A sea cave linked to some of the earliest Austronesian arrivals. The ferry from Batan takes about four hours and depends on the weather.','trip'],
['claveria','cagayan','Claveria','Claveria','Lakay-Lakay rocks','lakay','Two sea rocks named lakay and baket, old man and old woman. Fishermen look to the lakay as the guardian of the town.','ss'],
['calayan','cagayan','Calayan','Calayan','Calayan Island','island','Green hills and quiet coves in the Babuyan group, out in the channel north of Luzon.','ss'],
['santa-ana','cagayan','Santa Ana','Santa Ana','Cape Engaño Lighthouse','engano','A Spanish-era lighthouse from 1892 on Palaui Island. You reach it by boat, then a climb, with the Pacific on one side.','tl'],
['camalaniugan','cagayan','Camalaniugan','Camalaniugan','Santa Maria Bell','bell','A church bell from the 1590s, counted as the oldest in the Philippines.','wv'],
['baggao','cagayan','Baggao','Baggao','Blue Water Falls','falls','Turquoise pools and cascades deep in the Baggao forest. The same area has a cave system and Lipit Canyon.','star'],
['iguig','cagayan','Iguig','Iguig','Calvary Hills','calvary','Fourteen Stations of the Cross in larger-than-life statues, spread over 11 hectares of rolling hills above the Cagayan River.','wv'],
['penablanca','cagayan','Peñablanca','Peñablanca','Callao Cave','cave','Seven chambers, with light falling through the ceiling onto a small chapel. Stay for the sunset boat ride on the Pinacanauan River.','cag'],
['tuguegarao','cagayan','Tuguegarao City','Tuguegarao','St. Peter Metropolitan Cathedral','brick','The big red-brick cathedral in the center of the regional capital, and an easy first stop in the city.','none'],
['piat','cagayan','Piat','Piat','Basilica of Our Lady of Piat','basilica','Home of the patroness of Cagayan Valley. Pilgrims come here from all over the north.','wv'],
['maconacon','isabela','Maconacon','Maconacon','Maconacon Falls','falls2','A waterfall on the far side of the Sierra Madre, in a coastal town that also has a well-known hanging bridge.','isa'],
['palanan','isabela','Palanan','Palanan','Aguinaldo Shrine','aguinaldo','Marks where General Emilio Aguinaldo was captured by American forces in 1901.','ss'],
['dinapigue','isabela','Dinapigue','Dinapigue','Bonsai forest','bonsai','Naturally stunted trees along the Sierra Madre. The usual way in is from Aurora, not from the valley.','wvi'],
['san-pablo','isabela','San Pablo','San Pablo','San Pablo de Cabigan Church','ruins','The oldest church in Isabela. War bombing and an earthquake left it in ruins, but its bell tower is the tallest in the valley.','inq'],
['tumauini','isabela','Tumauini','Tumauini','St. Matthias Church','tumauini','Look closely at the walls: the decoration is baked clay. The round bell tower is the part everyone photographs.','ss'],
['ilagan','isabela','City of Ilagan','Ilagan','Ilagan Japanese Tunnel','tunnel','About 40 meters of war tunnel in Barangay Santo Tomas, once part of a Japanese military base.','jt'],
['alicia','isabela','Alicia','Alicia','Our Lady of Atocha Church','alicia','A brick Spanish-era church with a cylindrical bell tower and a matching brick fence.','isa'],
['ramon','isabela','Ramon','Ramon','Magat Dam','dam','A huge dam and reservoir on the Magat River, right by the Ifugao boundary. The reservoir view is the reason to stop.','isa'],
['santiago','isabela','City of Santiago','Santiago','La Salette Shrine','shrine','On Balintocatoc Hill, the highest point in the city.','inq'],
['diadi','nueva-vizcaya','Diadi','Diadi','Lower Magat Eco-Tourism Park','park','More than 1,120 hectares by the lower Magat River, with boating, swimming and camping.','mt'],
['quezon','nueva-vizcaya','Quezon','Quezon','Lintungan Falls','falls3','A waterfall stop in the quiet town of Quezon.','mt'],
['kasibu','nueva-vizcaya','Kasibu','Kasibu','Capisaan Cave','capisaan','One of the longest cave systems in the country at more than four kilometers, with an underground river inside.','gma'],
['ambaguio','nueva-vizcaya','Ambaguio','Ambaguio','Gulon Peak','peak','A mountain hike above the valley in Ambaguio.','mt'],
['bayombong','nueva-vizcaya','Bayombong','Bayombong','Saint Dominic Cathedral','dominic','The main church of Bayombong, the provincial capital.','tr2'],
['bambang','nueva-vizcaya','Bambang','Bambang','Salinas Salt Springs','salt','White salt built up on a hillside by a natural spring. What you see today is what remains of it.','mt'],
['dupax-del-sur','nueva-vizcaya','Dupax del Sur','Dupax del Sur','San Vicente Ferrer Church','dupax','An 18th-century brick church in a slow old town, with the Dampol Bridge from 1818 nearby.','mt'],
['santa-fe','nueva-vizcaya','Santa Fe','Santa Fe','Balete Pass','pass','Also called Dalton Pass: the zigzag road into Cagayan Valley, and the scene of a three-month battle in World War II.','pi'],
['diffun','quirino','Diffun','Diffun','Ganano Falls','falls','A drop of around 100 feet, reached by about an hour of trekking with river crossings.','tara'],
['cabarroguis','quirino','Cabarroguis','Cabarroguis','Tucod Falls','falls2','A waterfall with cool pools to dip in, in the provincial capital’s own backyard.','bm'],
['aglipay','quirino','Aglipay','Aglipay','Aglipay Caves','aglipay','A group of limestone caves about ten kilometers from the capital. Some passages are wet, so wear shoes with grip.','ws'],
['maddela','quirino','Maddela','Maddela','Governor’s Rapids','rapids','A two-hour river cruise between tall limestone walls on the Cagayan River.','bm'],
['nagtipunan','quirino','Nagtipunan','Nagtipunan','Siitan River','siitan','Ride a dugout canoe past Bimmapor, a rock shaped like the stern of a sinking ship.','ws']
].map(a=>({id:a[0],prov:a[1],key:a[2],town:a[3],name:a[4],art:a[5],text:a[6],src:S[a[7]]}));
/* landing pop-ups: name, place, longitude, latitude, drawing, island group */
const HOME=[['Basco Lighthouse','Batanes',121.96,20.4,'basco',0],['Calle Crisologo','Vigan',120.35,17.6,'vigan',0],['Banaue Rice Terraces','Ifugao',121.05,16.5,'terraces',0],['Mayon Volcano','Albay',123.6,13.35,'volcano',0],['El Nido','Palawan',119.4,11.1,'cove',0],['Boracay','Aklan',121.9,12.0,'island',1],['Magellan’s Cross','Cebu',123.45,10.9,'cross',1],['Chocolate Hills','Bohol',124.2,9.75,'choc',1],['San Juanico Bridge','Samar and Leyte',124.95,11.55,'bridge',1],['Siargao','Surigao del Norte',126.1,9.8,'surf',2],['Sunken Cemetery','Camiguin',124.85,9.05,'sunken',2],['Mount Apo','Davao',125.4,7.15,'peak',2],['Lake Sebu Falls','South Cotabato',124.4,6.25,'falls',2],['Vinta boats','Zamboanga',122.2,7.3,'vinta',2]];
const ISLES=[['luzon','Luzon','#a5c56b',118.35,15.4],['visayas','Visayas','#f3b95f',126.1,12.95],['mindanao','Mindanao','#ee9f9d',120.15,8.75]],DY=[0,42,90];
const grp=n=>/ (I|II|III|IV-A|V) |NCR|National Capital|Cordillera|CAR|MIMAROPA/.test(n+' ')?0:/ (VI|VII|VIII) |Negros|NIR|XVIII/.test(n+' ')?1:2;
const REG=MAP.reg.map(r=>({n:r[0],d:r[1],c:r[2],g:grp(r[0])}));
const ll=(x,y)=>[(x-116.7)*97.63,(21.25-y)*100];

const PC={batanes:'#7cc0c4',cagayan:'#f3b95f',isabela:'#a5c56b','nueva-vizcaya':'#ee9f9d',quirino:'#b99ccb'};
