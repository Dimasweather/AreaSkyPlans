/* AreaSkyPlans Quiz — self-contained, offline-friendly quiz engine. */
(function(){
'use strict';
var CATEGORIES=['Tech','Nature','Weather','Filmmaking','Celebrities','Space & Astronomy','Science','Geography','Sports','History'];
var bank={}; CATEGORIES.forEach(function(c){bank[c]={regular:[],big:[]};});
function add(c,t,q,a,correct,why){bank[c][t].push({q:q,a:a,correct:correct,why:why});}
function rows(c,t,items){items.forEach(function(x){add(c,t,x[0],x[1],x[2],x[3]));}}
rows('Tech','regular',[
['What does CPU stand for?',['Central Processing Unit','Computer Power Utility','Core Program Unit','Central Performance User'],0,'The CPU executes instructions and coordinates a computer’s work.'],
['Which language is primarily used to structure web pages?',['HTML','SQL','Python','C'],0,'HTML describes the structure and meaning of web content.'],
['What does “URL” identify?',['A web address','A type of battery','A file compression method','A computer monitor'],0,'A URL is the address used to locate a resource on the web.'],
['Which device routes data between different networks?',['Router','Keyboard','Microphone','Webcam'],0,'A router forwards network traffic between networks.'],
['What does RAM mainly provide?',['Temporary working memory','Permanent photo storage','A faster internet connection','Power backup'],0,'RAM holds data and instructions that active programs are using.'],
['Which is an example of an operating system?',['Linux','Bluetooth','USB-C','JPEG'],0,'Linux is an operating system; the others are a wireless standard, connector, and image format.'],
['What is phishing?',['A deceptive attempt to steal information','A way to cool a processor','A photo file type','A network cable standard'],0,'Phishing messages impersonate trusted sources to trick people into sharing information.'],
['What does open-source software generally mean?',['Its source code is available under a license','It can only run without internet','It is always free of charge','It cannot be modified'],0,'Open-source licenses allow people to inspect and often modify and redistribute the code.']
]);
rows('Tech','big',[
['Which protocol encrypts ordinary web traffic in HTTPS?',['TLS','FTP','DHCP','SMTP'],0,'HTTPS uses HTTP over TLS to protect data in transit.'],
['What is the main purpose of a database index?',['Speed up data lookups','Encrypt every database field','Replace backups','Compress network packets'],0,'An index helps a database find rows without scanning the entire table.'],
['In public-key cryptography, what key is safe to share?',['Public key','Private key','Recovery phrase','Session password'],0,'The public key can be shared; the private key must remain secret.'],
['What does “zero-day” describe?',['A vulnerability with no fix available when exploited or disclosed','A computer with no clock','A password changed daily','A system with zero files'],0,'The term refers to a flaw for which defenders have had zero days to prepare a patch.'],
['What is a container in software deployment?',['An isolated environment packaging an app and its dependencies','A physical server rack','A database backup tape','A web browser extension'],0,'Containers package an application and dependencies while sharing the host operating-system kernel.'],
['Which DNS record typically maps a hostname to an IPv4 address?',['A record','MX record','TXT record','CNAME record'],0,'An A record maps a name to an IPv4 address.']
]);
rows('Nature','regular',[
['What process lets plants use sunlight to make sugars?',['Photosynthesis','Fermentation','Pollination','Transpiration'],0,'Photosynthesis converts light energy into chemical energy stored in sugars.'],
['Which animal is a mammal that lays eggs?',['Platypus','Dolphin','Koala','Bat'],0,'The platypus is a monotreme, a group of egg-laying mammals.'],
['What is the largest living animal?',['Blue whale','African elephant','Giraffe','Whale shark'],0,'The blue whale is the largest known animal by mass.'],
['What do bees collect from flowers to make honey?',['Nectar','Tree sap','Pollen only','Dew'],0,'Honey bees turn flower nectar into honey; pollen is mainly a protein source.'],
['Which part of a tree usually absorbs water from soil?',['Roots','Leaves','Flowers','Bark'],0,'Roots take up water and dissolved minerals from the soil.'],
['What is a group of wolves commonly called?',['Pack','Flock','School','Colony'],0,'Wolves live and hunt in social groups called packs.'],
['Which biome is known for permafrost?',['Tundra','Savanna','Tropical rainforest','Temperate grassland'],0,'Tundra regions commonly have permanently frozen subsoil called permafrost.'],
['What is the main gas in Earth’s atmosphere?',['Nitrogen','Oxygen','Carbon dioxide','Argon'],0,'Nitrogen makes up about 78% of dry air.']
]);
rows('Nature','big',[
['What is the ecological term for a species’ role and resource use?',['Niche','Biome','Habitat corridor','Trophic cascade'],0,'A niche describes how a species lives, including its resources and interactions.'],
['Which relationship benefits one species while harming the other?',['Parasitism','Mutualism','Commensalism','Neutralism'],0,'A parasite benefits while its host is harmed.'],
['What is the name for the seasonal movement of animals between regions?',['Migration','Hibernation','Mimicry','Succession'],0,'Migration is regular movement, often linked to breeding or food availability.'],
['Which organisms are primary producers in most ocean food webs?',['Phytoplankton','Sharks','Zooplankton','Sea turtles'],0,'Phytoplankton photosynthesize and form the base of many marine food webs.'],
['What does biodiversity describe?',['Variety of life at genetic, species and ecosystem levels','Only the number of large mammals','The age of a forest','The amount of rainfall'],0,'Biodiversity includes variation within species, between species and among ecosystems.'],
['What is ecological succession?',['A gradual change in an ecological community over time','The daily movement of tides','A sudden change in an animal’s genes','The recycling of water in clouds'],0,'Succession is the process by which community composition changes over time.']
]);
rows('Weather','regular',[
['What instrument measures air temperature?',['Thermometer','Barometer','Anemometer','Rain gauge'],0,'A thermometer measures temperature.'],
['What does a barometer measure?',['Air pressure','Wind speed','Humidity','Rainfall'],0,'A barometer measures atmospheric pressure.'],
['Which cloud type is often associated with thunderstorms?',['Cumulonimbus','Cirrus','Stratus','Altocumulus'],0,'Cumulonimbus clouds grow vertically and can produce thunderstorms.'],
['What is the calm center of a tropical cyclone called?',['Eye','Wall','Front','Core deck'],0,'The eye is the relatively calm center, surrounded by the eyewall.'],
['What scale is commonly used to describe tornado intensity from damage?',['Enhanced Fujita scale','Beaufort scale','Saffir-Simpson scale','Richter scale'],0,'The Enhanced Fujita scale estimates tornado intensity from observed damage.'],
['What is dew point?',['Temperature at which air becomes saturated','The hottest temperature of the day','The speed of falling rain','The height of a cloud'],0,'Cooling air to its dew point brings it to saturation, often producing dew or cloud.'],
['Which boundary separates air masses and can bring changing weather?',['Front','Jet stream','Isobar','Rain shadow'],0,'A front is the boundary between air masses with different properties.'],
['What causes the seasons on Earth?',['Earth’s axial tilt as it orbits the Sun','Changing distance from the Sun alone','The Moon’s phases','Changes in ocean tides'],0,'Axial tilt changes sun angle and day length through the year.']
]);
rows('Weather','big',[
['What does CAPE estimate in a thunderstorm environment?',['Potential buoyant energy for rising air','Total rainfall expected','Wind chill at the surface','Cloud-base visibility'],0,'Convective Available Potential Energy measures the energy available to accelerate an air parcel upward.'],
['A temperature inversion is a layer where temperature generally…',['Increases with height','Decreases rapidly with height','Equals the dew point everywhere','Falls to zero'],0,'An inversion reverses the usual tropospheric temperature decrease and can suppress vertical mixing.'],
['What is wind shear?',['A change in wind speed or direction over distance','Wind blowing only offshore','A sudden drop in air pressure','The friction of rain on a window'],0,'Wind shear is a change in wind vector with height or horizontal distance.'],
['Which instrument measures wind speed?',['Anemometer','Hygrometer','Ceilometer','Pyranometer'],0,'Anemometers measure wind speed; many weather stations use cup or sonic designs.'],
['What does a radar reflectivity value in dBZ represent?',['Strength of returned radar signal from targets','Air temperature at cloud top','Lightning frequency','Wind direction'],0,'Reflectivity in dBZ describes returned energy and is related to precipitation particle size and concentration.'],
['What is a dryline?',['A boundary separating moist and drier air','A line of freezing rain','The edge of a hurricane eye','A contour of equal pressure'],0,'Drylines often separate moist Gulf air from much drier air and can focus thunderstorms.']
]);
rows('Filmmaking','regular',[
['What does a director guide?',['The creative performance and visual storytelling','Only the ticket sales','The theater’s sound system','The camera’s battery chemistry'],0,'The director shapes performances and the overall storytelling choices.'],
['What is a storyboard?',['A sequence of drawings planning shots','A list of actors’ phone numbers','A finished sound mix','A camera lens coating'],0,'Storyboards visualize scenes and shot order before filming.'],
['Which role records production sound on set?',['Production sound mixer','Gaffer','Costume designer','Script supervisor'],0,'The production sound mixer captures dialogue and other sound during filming.'],
['What is a close-up primarily used to show?',['A subject’s detail or expression','The entire landscape','A building’s floor plan','The camera crew'],0,'A close-up emphasizes a face, object or important detail.'],
['What does “cut” mean in editing?',['A transition from one shot to another','A camera battery type','A lighting measurement','A film rating'],0,'A cut is a direct edit joining one shot to the next.'],
['What is a gaffer responsible for?',['Electrical lighting on a production','Casting lead actors','Writing subtitles','Designing costumes'],0,'The gaffer leads the electrical and lighting crew.'],
['What is a shot list?',['A planned list of camera shots','A list of film festivals','A set of actor biographies','A sound-effects library'],0,'A shot list records the shots planned for a scene or production.'],
['What does frame rate measure?',['Frames displayed or recorded per second','Lens focal length','Microphone sensitivity','Film running time'],0,'Frame rate is measured in frames per second, or fps.']
]);
rows('Filmmaking','big',[
['What is the 180-degree rule designed to preserve?',['Consistent screen direction and spatial orientation','A constant exposure level','A 180-second scene length','A fixed camera aperture'],0,'The rule keeps the camera on one side of an action axis to preserve viewer orientation.'],
['In cinematography, what is a “rack focus”?',['Shifting focus from one subject plane to another','Moving the camera on a dolly','Changing the frame rate','Panning across a room'],0,'Rack focus deliberately transfers sharp focus between subjects or depth planes.'],
['What does a LUT commonly do in post-production?',['Maps color values for monitoring or grading','Removes all background noise','Synchronizes multiple cameras','Creates subtitles'],0,'A Look-Up Table transforms image color values, often for monitoring or a creative grade.'],
['What is diegetic sound?',['Sound that exists within the story world','Music added only for the audience','Silence between scenes','Audio recorded at a different frame rate'],0,'Characters can hear diegetic sound, such as dialogue or a radio playing in the scene.'],
['What does “coverage” mean during filming?',['Recording enough angles and shot sizes to edit a scene','Insuring the camera equipment','Lighting only the background','Filming without a script'],0,'Coverage gives editors the shots needed to construct a scene.'],
['What is a match cut?',['An edit linking shots through visual or audio similarity','A cut made only during a match scene','A transition that always fades to black','A cut that removes all dialogue'],0,'A match cut connects shots through a shared composition, movement, sound or idea.']
]);
rows('Celebrities','regular',[
['Which actor played Jack in the film Titanic (1997)?',['Leonardo DiCaprio','Tom Hanks','Brad Pitt','Matt Damon'],0,'Leonardo DiCaprio starred as Jack Dawson opposite Kate Winslet.'],
['Which singer released the album 1989?',['Taylor Swift','Adele','Rihanna','Beyoncé'],0,'Taylor Swift released 1989 in 2014.'],
['Who portrayed Hermione Granger in the Harry Potter films?',['Emma Watson','Keira Knightley','Natalie Portman','Daisy Ridley'],0,'Emma Watson played Hermione throughout the film series.'],
['Which actor voices Woody in the Toy Story films?',['Tom Hanks','Tim Allen','Billy Crystal','Robin Williams'],0,'Tom Hanks voices Woody; Tim Allen voices Buzz Lightyear.'],
['Which artist is known for the hit “Purple Rain”?',['Prince','David Bowie','Elton John','Stevie Wonder'],0,'Prince released “Purple Rain” as the title track of his 1984 album and film.'],
['Who played Black Panther in the 2018 film?',['Chadwick Boseman','Michael B. Jordan','Anthony Mackie','Idris Elba'],0,'Chadwick Boseman portrayed T’Challa in Black Panther.'],
['Which singer is nicknamed the “Queen of Pop”?',['Madonna','Dolly Parton','Celine Dion','Shakira'],0,'Madonna is widely known by the nickname Queen of Pop.'],
['Which actor played Indiana Jones in the original film series?',['Harrison Ford','Sean Connery','Tom Cruise','Mel Gibson'],0,'Harrison Ford portrayed the archaeologist-adventurer Indiana Jones.']
]);
rows('Celebrities','big',[
['Which director won the Academy Award for Best Director for Nomadland?',['Chloé Zhao','Greta Gerwig','Jane Campion','Sofia Coppola'],0,'Chloé Zhao won for directing Nomadland at the 2021 Oscars ceremony.'],
['Which musician composed the score for the film The Social Network?',['Trent Reznor and Atticus Ross','Hans Zimmer','John Williams','Alexandre Desplat'],0,'Reznor and Ross composed the film’s electronic score.'],
['What was the first feature film directed by Greta Gerwig?',['Lady Bird','Little Women','Barbie','Frances Ha'],0,'Lady Bird (2017) was Gerwig’s solo directorial feature debut.'],
['Which performer played both twins in The Parent Trap (1998)?',['Lindsay Lohan','Mary-Kate Olsen','Dakota Fanning','Amanda Bynes'],0,'Lindsay Lohan played Hallie Parker and Annie James.'],
['Which artist’s real name is Stefani Germanotta?',['Lady Gaga','Lana Del Rey','P!nk','Halsey'],0,'Lady Gaga was born Stefani Joanne Angelina Germanotta.'],
['Which actor won an Oscar for portraying Stephen Hawking in The Theory of Everything?',['Eddie Redmayne','Benedict Cumberbatch','Andrew Garfield','Gary Oldman'],0,'Eddie Redmayne won Best Actor for his portrayal of Hawking.']
]);
rows('Space & Astronomy','regular',[
['Which planet is known as the Red Planet?',['Mars','Venus','Jupiter','Mercury'],0,'Iron-rich dust gives Mars much of its reddish appearance.'],
['What is the closest star to Earth?',['The Sun','Sirius','Proxima Centauri','Vega'],0,'The Sun is our nearest star.'],
['Which planet has the most prominent ring system?',['Saturn','Earth','Mars','Neptune'],0,'Saturn’s extensive rings are made mostly of ice and rocky particles.'],
['What galaxy contains our Solar System?',['Milky Way','Andromeda','Triangulum','Whirlpool'],0,'Our Solar System is located in the Milky Way galaxy.'],
['What force keeps planets in orbit around the Sun?',['Gravity','Magnetism','Friction','Static electricity'],0,'The Sun’s gravity bends planets’ motion into orbital paths.'],
['What is the name of Earth’s natural satellite?',['The Moon','Europa','Titan','Phobos'],0,'The Moon is Earth’s only natural satellite.'],
['Which planet is the largest in our Solar System?',['Jupiter','Saturn','Neptune','Earth'],0,'Jupiter is the largest planet by diameter and mass.'],
['What do we call a rocky object that reaches Earth’s surface from space?',['Meteorite','Comet','Asteroid belt','Nebula'],0,'A meteorite is a fragment that survives passage through the atmosphere and lands.']
]);
rows('Space & Astronomy','big',[
['What is the Chandrasekhar limit approximately?',['1.4 solar masses','0.1 solar masses','5 solar masses','10 solar masses'],0,'Around 1.4 solar masses is the maximum stable mass for a non-rotating white dwarf.'],
['Which observation is strong evidence for an expanding universe?',['Galaxies’ redshifts','The phases of Venus','Sunspot cycles','Earth’s ocean tides'],0,'The systematic redshift-distance relation shows that distant galaxies are generally receding.'],
['What is the boundary around a black hole beyond which light cannot escape?',['Event horizon','Accretion disk','Photosphere','Magnetopause'],0,'The event horizon marks the boundary of no return.'],
['Which moon has lakes and seas of liquid methane and ethane?',['Titan','Europa','Io','Ganymede'],0,'Saturn’s moon Titan has stable surface lakes of liquid hydrocarbons.'],
['What is the Hubble constant used to describe?',['The present expansion rate of the universe','The mass of the Sun','The age of the Moon','The speed of light in glass'],0,'The Hubble constant relates a galaxy’s recession speed to its distance in the expanding universe.'],
['Which type of star is the Sun?',['G-type main-sequence star','Red supergiant','White dwarf','Neutron star'],0,'The Sun is a G2V main-sequence star.']
]);
rows('Science','regular',[
['What is the chemical symbol for gold?',['Au','Ag','Gd','Go'],0,'Au comes from the Latin word aurum.'],
['What is the basic unit of life?',['Cell','Atom','Tissue','Organ'],0,'Cells are the smallest units generally considered living.'],
['Which gas do humans need to breathe for cellular respiration?',['Oxygen','Helium','Hydrogen','Neon'],0,'Cells use oxygen in aerobic respiration to help release energy from nutrients.'],
['What is H₂O commonly known as?',['Water','Hydrogen peroxide','Salt','Ozone'],0,'A water molecule contains two hydrogen atoms and one oxygen atom.'],
['Which particle has a negative electric charge?',['Electron','Proton','Neutron','Photon'],0,'Electrons carry a negative elementary electric charge.'],
['What is the approximate pH of pure water at room temperature?',['7','1','4','12'],0,'Pure water is neutral at about pH 7 at 25°C.'],
['Which organ pumps blood through the human body?',['Heart','Liver','Lung','Kidney'],0,'The heart’s contractions circulate blood through the body.'],
['What is the speed of light in a vacuum, approximately?',['300,000 km/s','30,000 km/s','3,000 km/s','3 million km/s'],0,'Light travels at about 299,792 kilometres per second in a vacuum.']
]);
rows('Science','big',[
['Which law states that energy cannot be created or destroyed in an isolated system?',['First law of thermodynamics','Newton’s third law','Ohm’s law','Hooke’s law'],0,'The first law expresses conservation of energy.'],
['What is the SI unit of catalytic activity?',['Katal','Joule','Pascal','Tesla'],0,'The katal (kat) measures catalytic activity as moles converted per second.'],
['Which molecule carries genetic information in most living organisms?',['DNA','ATP','Glucose','Hemoglobin'],0,'DNA stores hereditary information in its nucleotide sequence.'],
['What is the name of the process by which mRNA is made from a DNA template?',['Transcription','Translation','Replication','Mutation'],0,'During transcription, RNA polymerase synthesizes RNA from DNA.'],
['Which phenomenon causes a wave to bend when it enters a medium at a different speed?',['Refraction','Diffraction','Interference','Polarization'],0,'Refraction is the change in wave direction caused by a change in speed.'],
['What does Avogadro’s constant count per mole?',['Specified elementary entities','Grams in a litre','Electrons in every atom','Wavelengths in a spectrum'],0,'One mole contains exactly 6.02214076 × 10²³ specified entities.']
]);
rows('Geography','regular',[
['What is the capital of Japan?',['Tokyo','Kyoto','Osaka','Sapporo'],0,'Tokyo is Japan’s capital and largest metropolitan area.'],
['Which is the largest ocean on Earth?',['Pacific Ocean','Atlantic Ocean','Indian Ocean','Arctic Ocean'],0,'The Pacific is the largest and deepest ocean basin.'],
['The Nile River flows into which sea?',['Mediterranean Sea','Red Sea','Black Sea','Arabian Sea'],0,'The Nile empties into the Mediterranean in northern Egypt.'],
['Which country is home to the city of Barcelona?',['Spain','Portugal','Italy','France'],0,'Barcelona is the capital of Catalonia in northeastern Spain.'],
['What is the world’s highest mountain above sea level?',['Mount Everest','K2','Kilimanjaro','Denali'],0,'Mount Everest reaches about 8,849 metres above sea level.'],
['Which continent contains the Sahara Desert?',['Africa','Asia','Australia','South America'],0,'The Sahara spans much of northern Africa.'],
['Which U.S. state is known as the Aloha State?',['Hawaii','Alaska','Florida','California'],0,'Hawaii’s official nickname is the Aloha State.'],
['What imaginary line divides Earth into Northern and Southern Hemispheres?',['Equator','Prime Meridian','Tropic of Cancer','International Date Line'],0,'The Equator is at 0 degrees latitude.']
]);
rows('Geography','big',[
['Which strait separates the Iberian Peninsula from North Africa?',['Strait of Gibraltar','Bosporus','Bering Strait','Dover Strait'],0,'The Strait of Gibraltar connects the Atlantic Ocean and Mediterranean Sea.'],
['Which country has the greatest number of time zones when overseas territories are included?',['France','Russia','United States','China'],0,'France spans many time zones through its overseas territories.'],
['What is the world’s largest inland body of water by area?',['Caspian Sea','Lake Superior','Lake Victoria','Aral Sea'],0,'The Caspian Sea is the largest enclosed inland body of water.'],
['Which river flows through Baghdad?',['Tigris','Euphrates','Jordan','Indus'],0,'Baghdad is situated on the Tigris River.'],
['Which mountain range forms a conventional boundary between Europe and Asia?',['Ural Mountains','Alps','Andes','Atlas Mountains'],0,'The Urals are commonly used as part of the Europe-Asia boundary.'],
['Which African country is entirely surrounded by South Africa?',['Lesotho','Eswatini','Botswana','Namibia'],0,'Lesotho is an enclave surrounded by South Africa.']
]);
rows('Sports','regular',[
['How many players from one basketball team are on court at a time?',['Five','Six','Seven','Eleven'],0,'A standard basketball team fields five players at a time.'],
['In soccer, what is it called when a player scores three goals in a match?',['Hat-trick','Grand slam','Eagle','Triple play'],0,'A hat-trick is three goals by one player in a match.'],
['How many rings are on the Olympic symbol?',['Five','Four','Six','Seven'],0,'The Olympic symbol has five interlaced rings.'],
['Which sport uses the terms love, deuce and ace?',['Tennis','Cricket','Hockey','Volleyball'],0,'These are standard terms in tennis scoring and play.'],
['What is the maximum score with one dart in standard darts?',['60','50','100',' triple 20 is 20'],0,'The triple-20 segment scores 60 points with one dart.'],
['In baseball, how many strikes usually make an out?',['Three','Two','Four','Five'],0,'A batter is out after a third strike, subject to specific dropped-third-strike rules.'],
['Which sport features a scrum?',['Rugby','Golf','Swimming','Badminton'],0,'A scrum restarts play in rugby after certain infringements.'],
['What color jersey is worn by the overall leader of the Tour de France?',['Yellow','Green','Polka dot','White'],0,'The yellow maillot jaune identifies the general classification leader.']
]);
rows('Sports','big',[
['In tennis, what is the term for a score of 40–40?',['Deuce','Advantage','Love','Break point'],0,'At deuce, a player must win two consecutive points to take the game.'],
['How long is an Olympic swimming pool?',['50 metres','25 metres','100 metres','200 metres'],0,'The long-course Olympic pool is 50 metres long.'],
['Which country won the first FIFA World Cup in 1930?',['Uruguay','Brazil','Italy','Argentina'],0,'Host nation Uruguay won the inaugural men’s World Cup in 1930.'],
['In golf, what is an albatross (double eagle)?',['Three under par on a hole','Two under par on a hole','One under par on a hole','Four under par on a hole'],0,'An albatross is a score three strokes under par on a hole.'],
['How many events make up a decathlon?',['Ten','Seven','Eight','Twelve'],0,'The decathlon comprises ten track-and-field events.'],
['In cricket, how many legal deliveries are in a standard over?',['Six','Five','Eight','Ten'],0,'A standard over consists of six legal balls.']
]);
rows('History','regular',[
['The ancient pyramids of Giza are in which modern country?',['Egypt','Greece','Mexico','Iraq'],0,'The Giza pyramid complex is on the outskirts of Cairo, Egypt.'],
['Who was the first president of the United States?',['George Washington','Thomas Jefferson','John Adams','James Madison'],0,'George Washington served as the first U.S. president from 1789 to 1797.'],
['In which year did the Berlin Wall fall?',['1989','1979','1991','1961'],0,'The Berlin Wall opened in November 1989.'],
['Which ship famously sank on its maiden voyage in 1912?',['Titanic','Lusitania','Bismarck','Endeavour'],0,'RMS Titanic sank in the North Atlantic in April 1912.'],
['The Renaissance began in which European country?',['Italy','France','Germany','England'],0,'The Renaissance began in Italy before spreading across Europe.'],
['Who was known as the Maid of Orléans?',['Joan of Arc','Catherine the Great','Eleanor of Aquitaine','Marie Curie'],0,'Joan of Arc helped lead French forces during the Hundred Years’ War.'],
['Which civilization built Machu Picchu?',['Inca','Maya','Aztec','Olmec'],0,'Machu Picchu was built by the Inca in the Andes of present-day Peru.'],
['What document was sealed by King John in 1215?',['Magna Carta','Declaration of Independence','Domesday Book','Bill of Rights'],0,'Magna Carta limited certain royal powers and became an influential constitutional document.']
]);
rows('History','big',[
['Which 1648 settlement is associated with ending the Thirty Years’ War?',['Peace of Westphalia','Treaty of Utrecht','Congress of Vienna','Treaty of Versailles'],0,'The Peace of Westphalia comprised treaties that ended the Thirty Years’ War in the Holy Roman Empire.'],
['Who was the Byzantine emperor during the construction of Hagia Sophia in its present form?',['Justinian I','Constantine XI','Theodosius I','Heraclius'],0,'Emperor Justinian I commissioned the sixth-century church completed in 537.'],
['The Meiji Restoration began in which year?',['1868','1603','1776','1912'],0,'The Meiji Restoration of 1868 restored imperial rule and began rapid modernization in Japan.'],
['Which empire used quipu for record-keeping?',['Inca Empire','Roman Empire','Mongol Empire','Ottoman Empire'],0,'The Inca used knotted-cord quipu to record information, including numerical data.'],
['Which battle in 1066 led to Norman rule in England?',['Battle of Hastings','Battle of Agincourt','Battle of Bosworth Field','Battle of Tours'],0,'William the Conqueror defeated Harold II at Hastings in 1066.'],
['Which ancient Greek historian is often called the “Father of History”?',['Herodotus','Thucydides','Plato','Homer'],0,'Herodotus wrote the Histories, an influential account of the Greco-Persian Wars and related events.']
]);

var root=document.getElementById('quiz'),state=null;
if(!root)return;
var $=function(id){return root.querySelector('#'+id)};
var bestKey='asqQuizBestV1',best=0;
try{best=Number(localStorage.getItem(bestKey))||0}catch(e){}
function shuffle(a){var b=a.slice();for(var i=b.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var x=b[i];b[i]=b[j];b[j]=x;}return b;}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]});}
function freshState(category){return {category:category,phase:'regular',round:1,score:0,answered:0,correct:0,incorrect:0,regularIndex:0,bigIndex:0,regularSet:[],bigSet:[],regularUsed:{},bigUsed:{},current:null,locked:false,bigCategory:null};}
function pickSet(category,type,count,used){
 var pool=bank[category][type],available=pool.filter(function(q){return !used[pool.indexOf(q)]});
 if(available.length<count){used={};available=pool.slice();}
 var selected=shuffle(available).slice(0,count);
 selected.forEach(function(q){used[pool.indexOf(q)]=true;});
 return {items:selected,used:used};
}
function beginRegular(){
 state.phase='regular';state.regularIndex=0;
 var p=pickSet(state.category,'regular',7,state.regularUsed);state.regularSet=p.items;state.regularUsed=p.used;
 ask();
}
function beginBig(){
 state.phase='big';state.bigIndex=0;
 var p=pickSet(state.bigCategory,'big',5,state.bigUsed);state.bigSet=p.items;state.bigUsed=p.used;
 ask();
}
function ask(){
 state.locked=false;
 var isBig=state.phase==='big',index=isBig?state.bigIndex:state.regularIndex;
 var q=(isBig?state.bigSet:state.regularSet)[index];
 state.current=q;
 var choices=shuffle(q.a.map(function(v,i){return {text:v,correct:i===q.correct};}));
 var total=isBig?5:7,number=index+1;
 $('quiz-kicker').textContent=isBig?'BIG QUIZ · '+state.bigCategory.toUpperCase():'REGULAR QUIZ · '+state.category.toUpperCase();
 $('quiz-progress-label').textContent=(isBig?'Big Quiz':'Round '+state.round)+' · Question '+number+' of '+total;
 $('quiz-progress').max=total;$('quiz-progress').value=number-1;
 $('quiz-question').textContent=q.q;
 $('quiz-options').innerHTML=choices.map(function(c,i){return '<button type="button" class="quiz-answer" data-correct="'+c.correct+'" data-index="'+i+'"><span class="quiz-letter">'+String.fromCharCode(65+i)+'</span><span>'+escapeHTML(c.text)+'</span></button>';}).join('');
 $('quiz-feedback').hidden=true;$('quiz-next').hidden=true;$('quiz-stop').hidden=false;
 $('quiz-score').textContent=state.score;$('quiz-answered').textContent=state.answered;
 show('play');
}
function show(id){root.querySelectorAll('[data-screen]').forEach(function(s){s.hidden=s.dataset.screen!==id;});}
function answer(btn){
 if(state.locked)return;state.locked=true;
 var right=btn.dataset.correct==='true',isBig=state.phase==='big';
 state.answered++;
 if(right){state.correct++;state.score+=isBig?2:1;}else state.incorrect++;
 $('quiz-score').textContent=state.score;$('quiz-answered').textContent=state.answered;
 root.querySelectorAll('.quiz-answer').forEach(function(b){b.disabled=true;if(b.dataset.correct==='true')b.classList.add('is-correct');else if(b===btn)b.classList.add('is-wrong');});
 $('quiz-feedback').hidden=false;
 $('quiz-feedback').className='quiz-feedback '+(right?'correct':'incorrect');
 $('quiz-feedback-title').textContent=right?'That’s right!':'Not quite';
 $('quiz-feedback-answer').textContent='Correct answer: '+state.current.a[state.current.correct];
 $('quiz-feedback-why').textContent=state.current.why;
 $('quiz-next').hidden=false;
 var index=isBig?state.bigIndex:state.regularIndex,total=isBig?5:7;
 $('quiz-next').textContent=index+1===total?(isBig?'See Big Quiz results':'Choose Big Quiz category'):'Next question';
}
function next(){
 if(!state.locked)return;
 if(state.phase==='regular'){
   state.regularIndex++;
   if(state.regularIndex<7)ask();else categoryPicker();
 }else{
   state.bigIndex++;
   if(state.bigIndex<5)ask();else bigResults();
 }
}
function categoryPicker(){
 $('big-category-label').textContent='Round '+state.round+' complete. Choose a category for the Big Quiz.';
 $('big-category-grid').innerHTML=CATEGORIES.map(function(c){return '<button type="button" class="quiz-category" data-category="'+escapeHTML(c)+'" aria-pressed="'+(c===state.category)+'">'+escapeHTML(c)+'</button>';}).join('');
 show('big-pick');
}
function bigResults(){
 $('result-round').textContent='Round '+state.round+' complete';
 $('result-score').textContent=state.score;
 $('result-correct').textContent=state.correct;
 $('result-incorrect').textContent=state.incorrect;
 $('result-answered').textContent=state.answered;
 $('result-big-category').textContent=state.bigCategory;
 if(state.score>best){best=state.score;try{localStorage.setItem(bestKey,String(best));}catch(e){}}
 $('result-best').textContent=best;
 show('round-results');
}
function continueGame(){state.round++;state.category=state.bigCategory;beginRegular();}
function finalResults(){
 if(state.score>best){best=state.score;try{localStorage.setItem(bestKey,String(best));}catch(e){}}
 $('final-score').textContent=state.score;$('final-correct').textContent=state.correct;
 $('final-incorrect').textContent=state.incorrect;$('final-answered').textContent=state.answered;
 $('final-best').textContent=best;$('final-rounds').textContent=state.round;
 show('final-results');
}
function stop(){if(!state)return;finalResults();}
function start(category){state=freshState(category);beginRegular();}
function welcome(){state=null;$('welcome-best').textContent=best;show('welcome');}
root.addEventListener('click',function(e){
 var b=e.target.closest('button');if(!b||!root.contains(b))return;
 if(b.dataset.category){if(root.querySelector('[data-screen="big-pick"]:not([hidden])')){state.bigCategory=b.dataset.category;beginBig();}else{start(b.dataset.category);}return;}
 if(b.classList.contains('quiz-answer')){answer(b);return;}
 switch(b.id){
 case 'quiz-start':var selected=root.querySelector('input[name="quiz-category"]:checked');if(selected)start(selected.value);break;
 case 'quiz-next':next();break;
 case 'quiz-stop':stop();break;
 case 'quiz-continue':continueGame();break;
 case 'quiz-stop-results':finalResults();break;
 case 'quiz-new':welcome();break;
 case 'quiz-back':welcome();break;
 }
});
function renderCategories(){
 $('category-grid').innerHTML=CATEGORIES.map(function(c,i){return '<label class="quiz-category-choice"><input type="radio" name="quiz-category" value="'+escapeHTML(c)+'" '+(i===0?'checked':'')+'><span>'+escapeHTML(c)+'</span></label>';}).join('');
}
renderCategories();welcome();
})();