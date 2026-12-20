/* AreaSkyPlans Quiz — self-contained, offline-friendly quiz engine. */
(function(){
'use strict';
var CATEGORIES=['Tech','Nature','Weather','Filmmaking','Celebrities','Space & Astronomy','Science','Geography','Sports','History'];
var bank={}; CATEGORIES.forEach(function(c){bank[c]={regular:[],big:[]};});
function add(c,t,q,a,correct,why){bank[c][t].push({q:q,a:a,correct:correct,why:why});}
function rows(c,t,items){items.forEach(function(x){add(c,t,x[0],x[1],x[2],x[3]);});}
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
['What is the maximum score with one dart in standard darts?',['60','50','100','20'],0,'The triple-20 segment scores 60 points with one dart.'],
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


/* Second regular-question bank: keeps back-to-back rounds from recycling the same handful of prompts. */
rows('Tech','regular',[
['Which company develops the Android operating system?',['Google','Nintendo','Adobe','Canon'],0,'Google leads development of the Android platform.'],
['What does a VPN create between a device and a network endpoint?',['An encrypted tunnel','A physical cable','A new email address','A larger hard drive'],0,'A virtual private network can encrypt traffic between the device and VPN server.'],
['Which file extension is commonly used for a JavaScript source file?',['.js','.py','.css','.sql'],0,'The .js extension is conventionally used for JavaScript files.'],
['What is two-factor authentication?',['Using two different types of proof to sign in','Using the same password twice','Signing in on two devices','Changing a password every two days'],0,'Two-factor authentication combines distinct factors, such as a password and a security key.'],
['Which unit is commonly used to measure network data rate?',['Bits per second','Pixels per inch','Watts per hour','Degrees Celsius'],0,'Network throughput is commonly expressed in bits per second.'],
['What does a QR code store?',['Encoded information readable by a scanner','Only a person’s photograph','A computer’s operating system','A Wi-Fi signal itself'],0,'A QR code is a two-dimensional barcode that encodes data.']
]);
rows('Nature','regular',[
['Which animal is the largest land mammal?',['African bush elephant','White rhinoceros','Hippopotamus','Giraffe'],0,'The African bush elephant is the largest living land mammal.'],
['What is the term for animals active mainly at night?',['Nocturnal','Diurnal','Arboreal','Aquatic'],0,'Nocturnal animals are primarily active during the night.'],
['Which plant part usually develops into a fruit?',['Ovary of a flower','Root cap','Leaf blade','Stem node'],0,'After fertilization, the flower ovary typically develops into a fruit.'],
['What do earthworms help improve in soil?',['Aeration and mixing','Salinity','Plastic content','Sunlight levels'],0,'Earthworms burrow and mix organic matter, helping soil structure and aeration.'],
['Which is a renewable natural resource when managed sustainably?',['Timber','Coal','Natural gas','Uranium'],0,'Forests can regrow, so timber can be renewable when harvesting is sustainable.'],
['What is the name for an animal that eats both plants and animals?',['Omnivore','Herbivore','Carnivore','Detritivore'],0,'Omnivores consume food from both plant and animal sources.']
]);
rows('Weather','regular',[
['What does a hygrometer measure?',['Humidity','Air pressure','Wind direction','Solar radiation'],0,'A hygrometer measures moisture in the air.'],
['What is the freezing point of water at standard pressure?',['0°C','10°C','32°C','100°C'],0,'Pure water freezes at 0°C, equivalent to 32°F, at standard pressure.'],
['Which cloud is usually thin, wispy and high in the sky?',['Cirrus','Cumulus','Stratus','Nimbostratus'],0,'Cirrus clouds are high-level clouds made mostly of ice crystals.'],
['What is wind chill?',['How cold wind makes exposed skin feel','The actual air temperature','The temperature of rain','The speed of a cold front'],0,'Wind chill describes the enhanced heat loss from exposed skin in cold, windy conditions.'],
['What is a rain shadow?',['A dry area on the leeward side of a mountain','A dark cloud at sunset','A type of radar echo','A ring around a hurricane'],0,'Air loses moisture on the windward side, leaving drier air descending on the leeward side.'],
['Which season has the longest daylight in the Northern Hemisphere?',['Summer','Winter','Autumn','Spring'],0,'The Northern Hemisphere receives its longest daylight near the June solstice.']
]);
rows('Filmmaking','regular',[
['What is a screenplay?',['The written script for a film','A camera support','A sound mixing console','A lighting gel'],0,'A screenplay contains the story, dialogue and action intended for the screen.'],
['Which camera movement rotates horizontally from a fixed position?',['Pan','Tilt','Dolly','Crane'],0,'A pan moves the camera left or right around a fixed vertical axis.'],
['What is Foley in film sound?',['Custom-recorded everyday sound effects','A camera lens brand','A type of film stock','A method of color correction'],0,'Foley artists perform and record sounds such as footsteps and cloth movement.'],
['What does a producer commonly oversee?',['Planning, resources and production logistics','Only the camera focus','The theater projection booth','The actors’ dialogue delivery'],0,'Producers help organize financing, staffing, schedules and overall production.'],
['What is a “wide shot” designed to show?',['A subject in its surrounding environment','Only a character’s eyes','A tiny object detail','A close view of a microphone'],0,'A wide shot establishes the subject’s surroundings and spatial context.'],
['What does continuity help maintain?',['Consistency between shots','The camera’s battery charge','A fixed movie length','The theater’s ticket price'],0,'Continuity keeps details such as props, positions and costumes consistent across edits.']
]);
rows('Celebrities','regular',[
['Which actor played Iron Man in the Marvel Cinematic Universe?',['Robert Downey Jr.','Chris Evans','Mark Ruffalo','Chris Hemsworth'],0,'Robert Downey Jr. portrayed Tony Stark / Iron Man.'],
['Which singer is known for the song “Rolling in the Deep”?',['Adele','Dua Lipa','Sia','Katy Perry'],0,'Adele released “Rolling in the Deep” on her album 21.'],
['Who directed the film Jaws?',['Steven Spielberg','George Lucas','James Cameron','Ron Howard'],0,'Steven Spielberg directed the 1975 thriller Jaws.'],
['Which actor starred as the title character in the 2004 film Ray?',['Jamie Foxx','Will Smith','Forest Whitaker','Don Cheadle'],0,'Jamie Foxx portrayed musician Ray Charles and won an Academy Award.'],
['Which band released the album Abbey Road?',['The Beatles','The Rolling Stones','Queen','The Who'],0,'The Beatles released Abbey Road in 1969.'],
['Who played Katniss Everdeen in The Hunger Games films?',['Jennifer Lawrence','Emma Stone','Shailene Woodley','Hailee Steinfeld'],0,'Jennifer Lawrence portrayed Katniss Everdeen in the film series.']
]);
rows('Space & Astronomy','regular',[
['Which planet is famous for its Great Red Spot?',['Jupiter','Mars','Venus','Uranus'],0,'Jupiter’s Great Red Spot is a long-lived giant storm.'],
['What is a light-year a measure of?',['Distance','Time','Brightness','Mass'],0,'A light-year is the distance light travels in one year.'],
['Which planet is closest to the Sun?',['Mercury','Venus','Earth','Mars'],0,'Mercury is the innermost planet in the Solar System.'],
['What do astronauts wear to protect themselves in space?',['Spacesuit','Wetsuit','Hazmat raincoat','Flight jacket'],0,'A spacesuit provides pressure, oxygen and thermal protection.'],
['What is the name of the first artificial satellite?',['Sputnik 1','Explorer 1','Vostok 1','Luna 2'],0,'The Soviet Union launched Sputnik 1 in 1957.'],
['Which planet rotates on its side relative to its orbit?',['Uranus','Mercury','Earth','Mars'],0,'Uranus has an extreme axial tilt of about 98 degrees.']
]);
rows('Science','regular',[
['What is the chemical symbol for oxygen?',['O','Ox','Og','Oy'],0,'The chemical symbol for oxygen is O.'],
['Which blood cells help carry oxygen?',['Red blood cells','White blood cells','Platelets','Stem cells'],0,'Hemoglobin in red blood cells binds and transports oxygen.'],
['What is the boiling point of water at sea level?',['100°C','50°C','0°C','150°C'],0,'At standard atmospheric pressure, water boils at 100°C.'],
['Which scientist formulated the three laws of motion?',['Isaac Newton','Albert Einstein','Marie Curie','Galileo Galilei'],0,'Newton published his laws of motion in the Principia in 1687.'],
['What is the center of an atom called?',['Nucleus','Electron cloud','Isotope','Molecule'],0,'An atom’s nucleus contains protons and neutrons.'],
['Which vitamin can the body produce in skin with sunlight exposure?',['Vitamin D','Vitamin C','Vitamin B12','Vitamin K'],0,'UVB light helps skin synthesize vitamin D.']
]);
rows('Geography','regular',[
['What is the capital of Canada?',['Ottawa','Toronto','Vancouver','Montreal'],0,'Ottawa is Canada’s capital city.'],
['Which desert covers much of Botswana and Namibia?',['Kalahari','Gobi','Atacama','Mojave'],0,'The Kalahari is a large semi-arid sandy savanna region in southern Africa.'],
['Which country is shaped like a boot?',['Italy','Norway','Chile','Vietnam'],0,'Italy’s peninsula is commonly described as boot-shaped.'],
['What is the capital of Australia?',['Canberra','Sydney','Melbourne','Perth'],0,'Canberra is Australia’s capital, located between Sydney and Melbourne.'],
['Which U.S. state has the longest coastline?',['Alaska','Florida','California','Texas'],0,'Alaska has by far the longest coastline among U.S. states.'],
['Which river runs through Paris?',['Seine','Rhine','Danube','Loire'],0,'The Seine flows through the heart of Paris.']
]);
rows('Sports','regular',[
['How many bases are on a standard baseball field?',['Four','Three','Five','Six'],0,'A baseball diamond has four bases, including home plate.'],
['In which sport would you perform a slam dunk?',['Basketball','Volleyball','Tennis','Handball'],0,'A slam dunk is a basketball shot scored by putting the ball directly through the hoop.'],
['What is the standard distance of a marathon?',['42.195 kilometres','40 kilometres','50 kilometres','26 kilometres'],0,'A marathon is 42.195 km, or 26 miles and 385 yards.'],
['Which sport uses a shuttlecock?',['Badminton','Squash','Table tennis','Lacrosse'],0,'Badminton players hit a feathered or synthetic shuttlecock over a net.'],
['How many points is a touchdown worth before the extra-point attempt?',['Six','Three','Seven','Two'],0,'A touchdown scores six points in American football.'],
['Which sport is played at Wimbledon?',['Tennis','Cricket','Polo','Rugby'],0,'Wimbledon is one of tennis’s four Grand Slam tournaments.']
]);
rows('History','regular',[
['Which ancient civilization built the Colosseum?',['Romans','Egyptians','Persians','Phoenicians'],0,'The Colosseum was built in Rome under the Flavian emperors.'],
['Who was the first woman to fly solo across the Atlantic Ocean?',['Amelia Earhart','Bessie Coleman','Harriet Quimby','Valentina Tereshkova'],0,'Amelia Earhart completed her solo transatlantic flight in 1932.'],
['The Great Fire of London occurred in which year?',['1666','1555','1707','1812'],0,'The Great Fire of London devastated parts of the city in September 1666.'],
['Which U.S. document begins “We the People”?',['The Constitution','The Declaration of Independence','The Articles of Confederation','The Emancipation Proclamation'],0,'The opening words of the U.S. Constitution are “We the People.”'],
['Who was the Egyptian queen associated with Julius Caesar and Mark Antony?',['Cleopatra VII','Nefertiti','Hatshepsut','Sobekneferu'],0,'Cleopatra VII ruled Ptolemaic Egypt and was allied with both Roman leaders.'],
['Which wall divided Berlin during the Cold War?',['Berlin Wall','Hadrian’s Wall','Great Wall','Western Wall'],0,'The Berlin Wall separated East and West Berlin from 1961 until 1989.']
]);


/* Additional advanced prompts provide two full Big Quiz rounds before reuse. */
rows('Tech','big',[
['Which HTTP status code conventionally means “Too Many Requests”?',['429','301','404','503'],0,'HTTP 429 indicates that the client has sent too many requests in a given period.'],
['What is the role of a cryptographic hash function?',['Produce a fixed-length digest from input data','Encrypt data so it can be decrypted with a key','Compress video without loss','Assign IP addresses'],0,'A cryptographic hash maps input data to a fixed-size digest and is designed to resist collisions and preimages.'],
['In Git, what does a merge conflict indicate?',['Changes cannot be combined automatically','The repository has no commits','A remote server is offline','A branch has been deleted'],0,'A merge conflict occurs when Git cannot determine how to reconcile overlapping changes.'],
['What is the primary purpose of a Content Delivery Network?',['Serve content from geographically distributed edge locations','Replace all application databases','Create user passwords','Compile source code'],0,'A CDN caches and serves content closer to users to reduce latency and origin load.'],
['What does idempotent mean for an API operation?',['Repeating it has the same intended effect as doing it once','It always returns a different response','It requires administrator access','It cannot be retried'],0,'An idempotent operation can be repeated without changing the intended result beyond the first application.']
]);
rows('Nature','big',[
['What is an ecotone?',['A transition zone between ecological communities','A species found only on islands','A nutrient cycle in deep ocean water','A dormant seed'],0,'An ecotone is a boundary or transition area between adjacent ecosystems or communities.'],
['Which process converts atmospheric nitrogen into biologically usable compounds?',['Nitrogen fixation','Denitrification','Evaporation','Photolysis'],0,'Nitrogen-fixing microbes convert N₂ into ammonia or related compounds.'],
['What is the term for a species with a disproportionately large effect on its ecosystem?',['Keystone species','Pioneer species','Indicator species','Invasive species'],0,'A keystone species has an ecological impact much larger than its abundance might suggest.'],
['What does “albedo” measure?',['The fraction of incoming radiation reflected by a surface','The rate of soil erosion','The acidity of rainwater','The density of a population'],0,'Albedo is a measure of surface reflectivity.'],
['Which succession begins on newly exposed surfaces without developed soil?',['Primary succession','Secondary succession','Seasonal succession','Trophic succession'],0,'Primary succession starts on surfaces such as bare rock where soil has not yet formed.']
]);
rows('Weather','big',[
['What is the lifted condensation level (LCL)?',['The height at which a rising parcel becomes saturated','The top of the stratosphere','The altitude where wind reaches 100 knots','The base of the ozone layer'],0,'The LCL approximates cloud base for a lifted unsaturated air parcel.'],
['Which parameter combines storm-relative helicity and CAPE in a commonly used supercell index?',['Significant Tornado Parameter','K-index','Lifted Index','Total Totals'],0,'The Significant Tornado Parameter combines ingredients including instability and low-level shear.'],
['In a thunderstorm sounding, what does a strongly negative Lifted Index generally indicate?',['An unstable environment','Strong atmospheric stability','No vertical wind shear','A saturated surface layer'],0,'A negative Lifted Index means a lifted parcel is warmer than its environment, indicating instability.'],
['What is frontogenesis?',['The strengthening or formation of a horizontal temperature gradient','The dissipation of a thunderstorm','The formation of sea ice','The daily reversal of coastal winds'],0,'Frontogenesis is the process that strengthens a frontal temperature gradient.'],
['What is a mesoscale convective system (MCS)?',['An organized complex of thunderstorms larger than an individual storm','A single fair-weather cumulus cloud','A tropical cyclone eye wall only','A local temperature sensor network'],0,'An MCS is an organized thunderstorm complex with mesoscale structure and duration.']
]);
rows('Filmmaking','big',[
['What is the Kuleshov effect?',['Meaning created by juxtaposing a face with different images','A lens distortion at wide angles','A method for recording dialogue','A technique for synchronizing sound'],0,'The Kuleshov effect describes how editing context changes the perceived meaning of a shot.'],
['What is the purpose of a production’s call sheet?',['Communicate the daily schedule and logistics to cast and crew','List the film’s awards','Record the final color grade','Track box-office revenue'],0,'A call sheet gives cast and crew the day’s locations, call times and essential production information.'],
['What is an anamorphic lens designed to do?',['Squeeze a wide image onto a narrower recording area','Increase microphone range','Record at a higher frame rate','Stabilize handheld footage electronically'],0,'Anamorphic lenses optically squeeze a wide field of view for later desqueezing.'],
['In editing, what is J-cut?',['Audio from the next scene begins before its picture appears','The next picture appears before its audio','A cut that removes all ambient sound','A transition shaped like the letter J'],0,'In a J-cut, the incoming scene’s audio leads the incoming picture.'],
['What does a continuity supervisor primarily document?',['Details needed to maintain consistency across takes and scenes','The film’s distribution contracts','The camera sensor temperature','The actors’ audition scores'],0,'The continuity supervisor tracks visual and narrative details for consistent editing.']
]);
rows('Celebrities','big',[
['Which actor directed and starred in the 1992 film A River Runs Through It?',['Robert Redford','Kevin Costner','Clint Eastwood','Mel Gibson'],0,'Robert Redford directed the film adaptation of Norman Maclean’s novella.'],
['Which composer wrote the music for the original Star Wars trilogy?',['John Williams','Jerry Goldsmith','Ennio Morricone','Danny Elfman'],0,'John Williams composed the iconic scores for the original Star Wars trilogy.'],
['Which actor won the Academy Award for Best Actor for The Pianist?',['Adrien Brody','Daniel Day-Lewis','Sean Penn','Nicolas Cage'],0,'Adrien Brody won the 2003 Best Actor Oscar for The Pianist.'],
['Which singer-songwriter released the album Blue in 1971?',['Joni Mitchell','Carole King','Joan Baez','Patti Smith'],0,'Joni Mitchell released Blue in 1971, an influential singer-songwriter album.'],
['Who portrayed Queen Elizabeth II in the first two seasons of The Crown?',['Claire Foy','Olivia Colman','Helen Mirren','Vanessa Kirby'],0,'Claire Foy played the young Queen Elizabeth II in seasons one and two.']
]);
rows('Space & Astronomy','big',[
['What is the Roche limit?',['The distance within which tidal forces can disrupt a satellite','The maximum distance of a comet’s tail','The boundary of the heliosphere','The orbital period of a binary star'],0,'Inside the Roche limit, tidal forces can overcome a satellite’s self-gravity.'],
['Which mission first landed humans on the Moon?',['Apollo 11','Apollo 8','Gemini 8','Apollo 13'],0,'Apollo 11 achieved the first crewed lunar landing in July 1969.'],
['What is a transit method used to detect exoplanets?',['Measuring a star’s dimming as a planet passes in front','Measuring radio bursts from a planet','Photographing a planet’s surface directly','Measuring the planet’s magnetic field'],0,'A planet crossing its star blocks a small fraction of starlight, producing a measurable dip.'],
['What is the cosmic microwave background?',['Relic radiation from the early universe','Radio emission from the Sun’s surface','Light reflected by interstellar dust','Radiation produced only by black holes'],0,'The CMB is cooled radiation released when the early universe became transparent.'],
['Which point in an orbit is closest to the Sun?',['Perihelion','Aphelion','Perigee','Apogee'],0,'Perihelion is the point in an orbit nearest the Sun.']
]);
rows('Science','big',[
['Which enzyme unwinds the DNA double helix during replication?',['Helicase','Ligase','Amylase','Lipase'],0,'Helicase separates the DNA strands by disrupting hydrogen bonds between bases.'],
['What is the SI base unit of luminous intensity?',['Candela','Lumen','Lux','Watt'],0,'The candela is the SI base unit for luminous intensity.'],
['Which quantum number describes the orientation of an orbital?',['Magnetic quantum number','Principal quantum number','Spin quantum number','Atomic number'],0,'The magnetic quantum number specifies an orbital’s orientation within a subshell.'],
['What is the name of the boundary between Earth’s crust and mantle?',['Mohorovičić discontinuity','Gutenberg discontinuity','Lehmann discontinuity','Conrad discontinuity'],0,'The Moho is the seismic boundary separating the crust from the mantle.'],
['Which particle mediates the electromagnetic force?',['Photon','Gluon','W boson','Higgs boson'],0,'The photon is the gauge boson associated with the electromagnetic interaction.']
]);
rows('Geography','big',[
['Which African lake is the source region of the White Nile commonly associated with the river’s longest headstream?',['Lake Victoria','Lake Chad','Lake Tanganyika','Lake Malawi'],0,'The White Nile’s main headstream is commonly traced to the Lake Victoria basin.'],
['Which country contains the autonomous region of Xinjiang?',['China','Mongolia','Kazakhstan','India'],0,'Xinjiang is an autonomous region in northwestern China.'],
['The Atacama Desert is primarily located in which country?',['Chile','Peru','Argentina','Bolivia'],0,'The Atacama lies mainly in northern Chile along the Pacific coast.'],
['Which European capital stands on the River Vltava?',['Prague','Vienna','Budapest','Warsaw'],0,'The Vltava River flows through Prague in the Czech Republic.'],
['What is the name of the sea between the Arabian Peninsula and northeast Africa?',['Red Sea','Black Sea','Baltic Sea','Coral Sea'],0,'The Red Sea separates northeast Africa from the Arabian Peninsula.']
]);
rows('Sports','big',[
['In Formula One, what does “pole position” mean?',['Starting first on the grid','Finishing first in the championship','Setting the fastest race lap','Winning a sprint race'],0,'Pole position is the first starting spot, usually earned through qualifying.'],
['Which athletics event combines a long jump, shot put and javelin among its disciplines?',['Decathlon','Marathon','Steeplechase','Race walking'],0,'The decathlon includes long jump, shot put and javelin among ten events.'],
['In rugby union, how many points is a try worth under current standard scoring?',['Five','Three','Two','Seven'],0,'A try is worth five points in rugby union.'],
['Which chess title is awarded by FIDE above International Master?',['Grandmaster','Candidate Master','FIDE Master','National Master'],0,'Grandmaster is the highest standard over-the-board title awarded by FIDE.'],
['In baseball statistics, what does WHIP measure?',['Walks plus hits per inning pitched','Wins in high-pressure innings','Home runs with runners in scoring position','Wild pitches per inning'],0,'WHIP measures walks and hits allowed per inning pitched.']
]);
rows('History','big',[
['Which 19th-century agreement divided spheres of influence in Africa among European powers?',['Berlin Conference','Congress of Berlin of 1878','Treaty of Tordesillas','Treaty of Paris'],0,'The Berlin Conference of 1884–85 formalized rules for European colonial claims in Africa.'],
['Who was the first emperor of a unified China?',['Qin Shi Huang','Liu Bang','Kublai Khan','Sun Yat-sen'],0,'Qin Shi Huang unified China in 221 BCE and founded the Qin dynasty.'],
['Which 1526 battle established Mughal power in northern India?',['First Battle of Panipat','Battle of Plassey','Battle of Talikota','Battle of Haldighati'],0,'Babur defeated Ibrahim Lodi at the First Battle of Panipat in 1526.'],
['What was the principal purpose of the Marshall Plan?',['Economic recovery of postwar Europe','Creation of the United Nations','Rebuilding the Berlin Wall','Establishing the European Union'],0,'The Marshall Plan provided U.S. aid to help rebuild European economies after World War II.'],
['Which dynasty built much of the Great Wall’s best-known surviving fortifications?',['Ming dynasty','Han dynasty','Qing dynasty','Tang dynasty'],0,'Many of the best-preserved Great Wall sections date to the Ming dynasty.']
]);

var root=document.getElementById('quiz'),state=null,generation=0;
if(!root)return;
var $=function(id){return root.querySelector('#'+id)};
var bestKey='asqQuizBestV1',best=0;
try{best=Number(localStorage.getItem(bestKey))||0}catch(e){}
function shuffle(a){var b=a.slice();for(var i=b.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var x=b[i];b[i]=b[j];b[j]=x;}return b;}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]});}
function freshState(category){return {cancelled:false,category:category,phase:'regular',round:1,score:0,answered:0,correct:0,incorrect:0,regularIndex:0,bigIndex:0,regularSet:[],bigSet:[],regularUsed:{},bigUsed:{},groqRecent:{},current:null,locked:false,bigCategory:null};}
function pickBuiltIn(category,type,count,used){
 var pool=bank[category][type],available=pool.filter(function(q){return !used[pool.indexOf(q)]});
 if(available.length<count){used={};available=pool.slice();}
 var selected=shuffle(available).slice(0,count);
 selected.forEach(function(q){used[pool.indexOf(q)]=true;});
 return {items:selected,used:used};
}
async function getGroqQuestions(category,type,count,gameState){
 var key=category+'|'+type,recent=gameState.groqRecent[key]||[];
 var response=await fetch('/api/quiz/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({category:category,difficulty:type,recent:recent})});
 if(!response.ok)throw new Error('Groq unavailable');
 var data=await response.json();
 if(!Array.isArray(data.questions)||data.questions.length!==count)throw new Error('Invalid Groq response');
 data.questions.forEach(function(q){
  if(!q||typeof q.q!=='string'||!Array.isArray(q.a)||q.a.length!==4||!Number.isInteger(q.correct)||q.correct<0||q.correct>3||typeof q.why!=='string')throw new Error('Invalid question');
 });
 gameState.groqRecent[key]=recent.concat(data.questions.map(function(q){return q.q})).slice(-30);
 return data.questions;
}
async function prepareRound(category,type,count,builtInCount,used,gameState){
 var fallback=pickBuiltIn(category,type,count,Object.assign({},used));
 var built=pickBuiltIn(category,type,builtInCount,Object.assign({},used));
 try{
  var generated=await getGroqQuestions(category,type,count-builtInCount,gameState);
  return {items:shuffle(built.items.concat(generated)),used:built.used,generated:true};
 }catch(error){
  console.warn('Using built-in quiz questions:',error);
  return {items:fallback.items,used:fallback.used,generated:false};
 }
}
async function beginRegular(){
 var run=generation,game=state;
 state.phase='regular';state.regularIndex=0;
 $('quiz-kicker').textContent='PREPARING QUESTIONS…';
 $('quiz-question').textContent='Getting your questions ready…';
 $('quiz-options').innerHTML='';
 $('quiz-feedback').hidden=true;$('quiz-next').hidden=true;$('quiz-stop').hidden=false;show('play');
 var p=await prepareRound(game.category,'regular',7,3,game.regularUsed,game);
 if(!state||state!==game||game.cancelled||run!==generation)return;
 game.regularSet=p.items;game.regularUsed=p.used;
 game.questionSource=p.generated?'Built-in + Groq questions':'Built-in questions (Groq unavailable)';
 ask();
}
async function beginBig(){
 var run=generation,game=state;
 state.phase='big';state.bigIndex=0;state.bigStartScore=state.score;
 $('quiz-kicker').textContent='PREPARING BIG QUIZ…';
 $('quiz-question').textContent='Getting your harder questions ready…';
 $('quiz-options').innerHTML='';
 $('quiz-feedback').hidden=true;$('quiz-next').hidden=true;$('quiz-stop').hidden=false;show('play');
 var p=await prepareRound(game.bigCategory,'big',5,2,game.bigUsed,game);
 if(!state||state!==game||game.cancelled||run!==generation)return;
 game.bigSet=p.items;game.bigUsed=p.used;
 game.questionSource=p.generated?'Built-in + Groq questions':'Built-in questions (Groq unavailable)';
 ask();
}
function ask(){
 state.locked=false;
 var isBig=state.phase==='big',index=isBig?state.bigIndex:state.regularIndex;
 var q=(isBig?state.bigSet:state.regularSet)[index];
 state.current=q;
 var choices=shuffle(q.a.map(function(v,i){return {text:v,correct:i===q.correct};}));
 var total=isBig?5:7,number=index+1;
 $('quiz-kicker').textContent=isBig?'BIG QUIZ · '+state.bigCategory.toUpperCase()+' · 2 POINTS EACH':'REGULAR QUIZ · '+state.category.toUpperCase()+' · 1 POINT EACH';
 $('quiz-kicker').textContent+=' · '+(state.questionSource||'');
 $('quiz-progress-label').textContent='Round '+state.round+' · '+(isBig?'Big Quiz':'Regular Quiz')+' · Question '+number+' of '+total;
 $('quiz-progress').max=total;$('quiz-progress').value=number;
 $('quiz-question').textContent=q.q;
 $('quiz-options').innerHTML=choices.map(function(c,i){return '<button type="button" class="quiz-answer" data-correct="'+c.correct+'" data-index="'+i+'"><span class="quiz-letter">'+String.fromCharCode(65+i)+'</span><span>'+escapeHTML(c.text)+'</span></button>';}).join('');
 $('quiz-feedback').hidden=true;$('quiz-next').hidden=true;$('quiz-stop').hidden=false;
 $('quiz-score').textContent=state.score;$('quiz-answered').textContent=state.answered;$('quiz-correct').textContent=state.correct;$('quiz-incorrect').textContent=state.incorrect;
 show('play');
}
function show(id){root.querySelectorAll('[data-screen]').forEach(function(s){s.hidden=s.dataset.screen!==id;});}
function answer(btn){
 if(state.locked)return;state.locked=true;
 var right=btn.dataset.correct==='true',isBig=state.phase==='big';
 state.answered++;
 if(right){state.correct++;state.score+=isBig?2:1;}else state.incorrect++;
 if(state.score>best){best=state.score;try{localStorage.setItem(bestKey,String(best));}catch(e){}}
 $('quiz-score').textContent=state.score;$('quiz-answered').textContent=state.answered;$('quiz-correct').textContent=state.correct;$('quiz-incorrect').textContent=state.incorrect;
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
 $('result-big-points').textContent=(state.score-state.bigStartScore)+' / 10 points';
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
function stop(){if(!state)return;generation++;state.cancelled=true;finalResults();}
function start(category){generation++;state=freshState(category);beginRegular();}
function welcome(){generation++;state=null;$('welcome-best').textContent=best;show('welcome');}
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
 case 'quiz-back':finalResults();break;
 }
});
function renderCategories(){
 $('category-grid').innerHTML=CATEGORIES.map(function(c,i){return '<label class="quiz-category-choice"><input type="radio" name="quiz-category" value="'+escapeHTML(c)+'" '+(i===0?'checked':'')+'><span>'+escapeHTML(c)+'</span></label>';}).join('');
}
renderCategories();welcome();
})();