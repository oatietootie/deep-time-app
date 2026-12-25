// Facts. Ages are in millions of years ago. To add an animal: add it here and draw it in art.js.

// Colours follow the international geological time chart.
const PERIODS = [
  ['Cambrian', 539, 487, '#8fae5f'], ['Ordovician', 487, 443, '#1f9e80'], ['Silurian', 443, 420, '#b3e1b6'], ['Devonian', 420, 359, '#cf9340'],
  ['Carboniferous', 359, 299, '#67a599'], ['Permian', 299, 252, '#f05a3c'], ['Triassic', 252, 201, '#a04fb0'], ['Jurassic', 201, 143, '#34b2c9'],
  ['Cretaceous', 143, 66, '#7fc64e'], ['Paleogene', 66, 23, '#fd9a52'], ['Neogene', 23, 2.6, '#ffe04a'], ['Quaternary', 2.6, 0, '#f7f3a0']
].map(([name, from, to, color]) => ({ name, from, to, color }));

const GROUPS = { dino: 'Dinosaurs', sea: 'Sea life', bug: 'Bugs', beast: 'Beasts' };

// size = headline length in metres, vis = width of the drawing in metres (for the size comparison)
const CREATURES = [
  { id: 'trex', name: 'Tyrannosaurus rex', say: 'tie-RAN-oh-SORE-us', means: 'Tyrant lizard king', g: 'dino', from: 68, to: 66, place: 'Western North America', size: 12.3, dim: 'long', mass: 'About 8 tonnes', diet: 'Meat', scene: 'fern', facts: [
    'Its bite was the strongest of any known land animal, powerful enough to crush solid bone.',
    'Those famous tiny arms were about a metre long and packed with muscle.',
    'Teenage T. rex put on roughly 2 kg every single day during its growth spurt.',
    'It probably couldn’t run like in the films. Computer models suggest a brisk 20 to 27 km/h.',
    'The part of its brain that handled smell was huge. It could likely sniff out a meal from far away.'] },
  { id: 'triceratops', name: 'Triceratops', say: 'try-SEH-ra-tops', means: 'Three-horned face', g: 'dino', from: 68, to: 66, place: 'Western North America', size: 8.5, dim: 'long', mass: '6 to 9 tonnes', diet: 'Plants', scene: 'plain', facts: [
    'Healed wounds on its frill match the shape of another Triceratops’ horns. They fought each other.',
    'It had up to 800 teeth, stacked in columns so new ones were always ready to replace old ones.',
    'Its head could be 2.5 metres long, one of the largest skulls of any land animal ever.',
    'Babies had stubby little horns that curved backwards, then swung forwards as they grew up.'] },
  { id: 'velociraptor', name: 'Velociraptor', say: 'vel-OSS-ee-rap-tor', means: 'Swift thief', g: 'dino', from: 75, to: 71, place: 'Mongolia and China', size: 1.8, dim: 'long', mass: 'About 15 kg', diet: 'Meat', scene: 'desert', facts: [
    'The real animal was about the size of a turkey. The film version was based on its bigger cousin, Deinonychus.',
    'Bumps on its arm bone show where large feathers were anchored, just like on a bird’s wing.',
    'One fossil shows a Velociraptor and a Protoceratops locked in combat, buried mid-fight.',
    'It walked with its big curved toe claw held off the ground, which kept it sharp.'] },
  { id: 'spinosaurus', name: 'Spinosaurus', say: 'SPINE-oh-SORE-us', means: 'Spine lizard', g: 'dino', from: 100, to: 94, place: 'North Africa', size: 14, dim: 'long', mass: 'About 7 tonnes', diet: 'Fish and meat', scene: 'swamp', facts: [
    'It may be the longest meat-eating dinosaur ever found, longer than T. rex.',
    'Its tail was shaped like a tall paddle. Scientists still argue over whether it swam or waded.',
    'The spines holding up its sail were as tall as a grown-up: about 1.65 metres.',
    'The first skeleton ever found was destroyed when Munich was bombed in 1944.'] },
  { id: 'ankylosaurus', name: 'Ankylosaurus', say: 'an-KIE-loh-SORE-us', means: 'Fused lizard', g: 'dino', from: 68, to: 66, place: 'Western North America', size: 7, dim: 'long', mass: '5 to 8 tonnes', diet: 'Plants', scene: 'fern', facts: [
    'Its tail club was solid bone and could swing hard enough to break a predator’s leg.',
    'Some of its close relatives even had armoured eyelids.',
    'No one has ever found a complete skeleton. We piece it together from partial ones.',
    'The bones in the end of its tail were locked together, making a stiff handle for the club.'] },
  { id: 'parasaurolophus', name: 'Parasaurolophus', say: 'PA-ra-sore-OL-oh-fus', means: 'Near crested lizard', g: 'dino', from: 77, to: 73, place: 'Western North America', size: 9, dim: 'long', mass: '3 to 5 tonnes', diet: 'Plants', scene: 'fern', facts: [
    'Its crest was hollow and worked like a trombone, making deep, booming calls.',
    'Scientists have rebuilt the crest on a computer to recreate the sound it may have made.',
    'Air travelled from its nose, up the crest, back down again and then into its lungs.',
    'Youngsters had only a small bump. The crest grew as they did, so their voices got deeper.'] },
  { id: 'therizinosaurus', name: 'Therizinosaurus', say: 'THERRY-zin-oh-SORE-us', means: 'Scythe lizard', g: 'dino', from: 71, to: 68, place: 'Mongolia', size: 9.5, dim: 'long', mass: 'About 5 tonnes', diet: 'Plants', scene: 'swamp', facts: [
    'It had the longest claws of any known animal: over 50 cm each.',
    'Despite the terrifying claws, it was almost certainly a plant eater.',
    'When its claws were first found, scientists thought they belonged to a giant turtle-like reptile.',
    'It came from the same wider family as T. rex and Velociraptor but gave up on hunting.'] },
  { id: 'pachycephalosaurus', name: 'Pachycephalo\u00adsaurus', say: 'PACK-ee-SEF-a-loh-SORE-us', means: 'Thick-headed lizard', g: 'dino', from: 70, to: 66, place: 'Western North America', size: 4.5, dim: 'long', mass: 'About 450 kg', diet: 'Mostly plants', scene: 'plain', facts: [
    'The bone on top of its head could be about 25 cm thick.',
    'Around one in five fossil domes from its family show injuries, a sign that they butted heads.',
    'Two other “species” with flat, spiky skulls may just be Pachycephalosaurus kids.',
    'Its front teeth were sharp and pointed, so it may have eaten more than just leaves.'] },
  { id: 'stegosaurus', name: 'Stegosaurus', say: 'STEG-oh-SORE-us', means: 'Roof lizard', g: 'dino', from: 155, to: 145, place: 'North America and Portugal', size: 7, dim: 'long', mass: 'About 5 tonnes', diet: 'Plants', scene: 'fern', facts: [
    'It weighed as much as an elephant, but its brain was roughly the size of a lime.',
    'Its spiky tail is officially called a “thagomizer”, a word invented in a Far Side cartoon.',
    'One Allosaurus fossil has a hole in its tail bone that matches a Stegosaurus spike.',
    'Its plates were full of blood vessels. They may have been for showing off, controlling heat, or both.'] },
  { id: 'brachiosaurus', name: 'Brachiosaurus', say: 'BRAK-ee-oh-SORE-us', means: 'Arm lizard', g: 'dino', from: 154, to: 150, place: 'Western North America', size: 20, dim: 'long', mass: '30 to 50 tonnes', diet: 'Plants', scene: 'fern', facts: [
    'Its front legs were longer than its back legs, so its whole body sloped upwards like a giraffe’s.',
    'Its bones were filled with air pockets, which made that enormous neck much lighter.',
    'It didn’t chew. It raked leaves off branches and swallowed them whole.',
    'It was as heavy as several elephants put together, yet it hatched from an egg.'] },
  { id: 'archaeopteryx', name: 'Archaeopteryx', say: 'ark-ee-OP-ter-ix', means: 'Ancient wing', g: 'dino', from: 151, to: 149, place: 'Germany', size: .5, dim: 'long', mass: 'Up to 1 kg', diet: 'Insects and small animals', scene: 'swamp', facts: [
    'It had feathered wings like a bird, but also teeth, claws and a long bony tail like a dinosaur.',
    'The first skeleton turned up just two years after Darwin published On the Origin of Species.',
    'Tiny pigment traces show at least one of its feathers was partly or fully black.',
    'It was about the size of a raven and could probably only fly in short bursts.'] },
  { id: 'coelophysis', name: 'Coelophysis', say: 'SEE-loh-FIE-sis', means: 'Hollow form', g: 'dino', from: 215, to: 200, place: 'Southwestern USA', size: 3, dim: 'long', mass: 'About 20 kg', diet: 'Small animals', scene: 'desert', facts: [
    'A Coelophysis skull has been to space. It flew on the space shuttle Endeavour in 1998.',
    'Hundreds of them were found buried together at Ghost Ranch in New Mexico.',
    'It was once accused of eating its own young. The “baby” in its belly was really a small reptile.',
    'It lived when dinosaurs were still the underdogs and crocodile relatives ruled the land.'] },

  { id: 'mosasaurus', name: 'Mosasaurus', say: 'MOH-za-SORE-us', means: 'Meuse river lizard', g: 'sea', from: 82, to: 66, place: 'Oceans worldwide', size: 12, dim: 'long', mass: 'About 10 tonnes', diet: 'Almost anything', scene: 'deep', facts: [
    'It wasn’t a dinosaur. Its closest living relatives are lizards and snakes.',
    'It had a second set of teeth on the roof of its mouth to stop prey wriggling free.',
    'Mosasaurs never came ashore to lay eggs. They gave birth to live young at sea.',
    'French soldiers carried off the most famous skull from Maastricht in the 1790s. It’s still in Paris.'] },
  { id: 'archelon', name: 'Archelon', say: 'AR-kell-on', means: 'Ruling turtle', g: 'sea', from: 80, to: 74, place: 'Seas over North America', size: 4.6, dim: 'long', mass: '2 to 3 tonnes', diet: 'Soft sea animals', scene: 'sea', facts: [
    'It’s the largest sea turtle ever found: longer than most cars.',
    'Its shell wasn’t solid. It was a bony frame, probably covered in leathery skin.',
    'It swam over what is now South Dakota, when a sea split North America in two.',
    'Unlike many land turtles, it couldn’t pull its head or flippers inside its shell.'] },
  { id: 'elasmosaurus', name: 'Elasmosaurus', say: 'el-LAZZ-moh-SORE-us', means: 'Thin plate lizard', g: 'sea', from: 81, to: 77, place: 'Seas over North America', size: 10.3, dim: 'long', mass: 'About 3 tonnes', diet: 'Fish and squid', scene: 'sea', facts: [
    'Its neck had 72 bones. You have seven, and so does a giraffe.',
    'The scientist who first rebuilt it put the head on the end of the tail by mistake.',
    'It couldn’t lift its neck high out of the water like a swan. The neck was far too heavy.',
    'Its relatives swallowed stones, possibly to grind up food or help with balance.'] },
  { id: 'deinosuchus', name: 'Deinosuchus', say: 'DIE-noh-SOO-kus', means: 'Terrible crocodile', g: 'beast', from: 82, to: 73, place: 'North America', size: 10.5, dim: 'long', mass: 'About 5 tonnes or more', diet: 'Turtles, dinosaurs, anything', scene: 'swamp', facts: [
    'This giant croc relative hunted dinosaurs. Its bite marks have been found on their bones.',
    'Its teeth were thick and blunt, about the size of bananas, and good for cracking turtle shells.',
    'It could live for around 50 years, and kept growing for most of that time.',
    'It weighed several times as much as the biggest crocodiles alive today.'] },
  { id: 'quetzalcoatlus', name: 'Quetzalcoatlus', say: 'KET-zal-koh-AT-lus', means: 'Feathered serpent god', g: 'beast', from: 68, to: 66, place: 'Texas, USA', size: 10.5, dim: 'wingspan', vis: 4.6, mass: 'About 200 to 250 kg', diet: 'Small animals', scene: 'dusk', facts: [
    'It was as tall as a giraffe, and it could fly.',
    'With wings about 10 metres across, it was as wide as a small aeroplane.',
    'It probably took off by vaulting into the air with all four limbs.',
    'It was a pterosaur, not a dinosaur. Pterosaurs were the dinosaurs’ flying cousins.',
    'It likely stalked across the ground like a stork, picking up small animals with its long beak.'] },
  { id: 'shonisaurus', name: 'Shonisaurus', say: 'SHOW-nee-SORE-us', means: 'Shoshone lizard', g: 'sea', from: 237, to: 227, place: 'Nevada, USA', size: 14, dim: 'long', mass: 'About 25 tonnes', diet: 'Fish, squid and reptiles', scene: 'deep', facts: [
    'It was a reptile the size of a whale, shaped like a dolphin, that lived in the Triassic.',
    'Dozens of them died in one place in Nevada. It may have been where they gathered to give birth.',
    'It’s the state fossil of Nevada, a desert that used to be sea floor.',
    'It belonged to the ichthyosaurs, which had some of the largest eyes of any animals ever.'] },
  { id: 'basilosaurus', name: 'Basilosaurus', say: 'BASS-ill-oh-SORE-us', means: 'King lizard', g: 'sea', from: 41, to: 34, place: 'Egypt, USA and beyond', size: 18, dim: 'long', mass: 'About 15 tonnes', diet: 'Fish and smaller whales', scene: 'deep', facts: [
    'It’s a whale, but its name means “king lizard” because scientists first mistook it for a reptile.',
    'It still had tiny back legs, left over from when whales walked on land.',
    'Its bones lie all over the Egyptian desert, in a place called Whale Valley.',
    'Its bones were so common in 1800s Alabama that people used them as furniture.'] },
  { id: 'megalodon', name: 'Megalodon', say: 'MEG-a-loh-don', means: 'Big tooth', g: 'sea', from: 15, to: 3.6, place: 'Oceans worldwide', size: 16, dim: 'or more long', mass: 'Over 50 tonnes', diet: 'Whales and other big prey', scene: 'deep', facts: [
    'Its teeth could be 18 cm long, about the size of your hand.',
    'We’ve never found a whole skeleton. Shark skeletons are cartilage, which rarely turns to fossil.',
    'A 2025 study estimates the very biggest could have reached 24 metres.',
    'Newborns may have been nearly 4 metres long, bigger than most adult sharks today.',
    'It was partly warm-blooded, which let it hunt fast in cool water.'] },
  { id: 'helicoprion', name: 'Helicoprion', say: 'HEL-ee-COP-ree-on', means: 'Spiral saw', g: 'sea', from: 290, to: 270, place: 'Oceans worldwide', size: 6, dim: 'long', mass: 'Unknown', diet: 'Soft squid-like animals', scene: 'sea', facts: [
    'It had a spiral of teeth in its lower jaw that looked just like a circular saw.',
    'For a century nobody knew where the spiral went. Drawings put it on the nose, back and even tail.',
    'CT scans finally solved the puzzle in 2013: the spiral filled the lower jaw.',
    'It never lost a tooth. Old ones just rolled into the centre of the spiral.'] },
  { id: 'dunkleosteus', name: 'Dunkleosteus', say: 'dun-kul-OSS-tee-us', means: 'Dunkle’s bone', g: 'sea', from: 382, to: 358, place: 'North America, Europe, Morocco', size: 4, dim: 'long', mass: 'About 1 tonne', diet: 'Other armoured fish', scene: 'deep', facts: [
    'It had no real teeth. Its jaws were sharp blades of bone that sharpened themselves.',
    'Its head and shoulders were covered in thick bony armour, like a swimming tank.',
    'It opened its mouth so fast that it sucked prey straight in.',
    'It used to be drawn at 8 metres or more. A 2023 study cut that to about 4 metres, but chunky.'] },
  { id: 'tiktaalik', name: 'Tiktaalik', say: 'tik-TAH-lick', means: 'Large freshwater fish (Inuktitut)', g: 'sea', from: 376, to: 374, place: 'Arctic Canada', size: 2.5, dim: 'long', mass: 'Unknown', diet: 'Fish and small animals', scene: 'swamp', facts: [
    'It was a fish that could do a push-up. Its fins had wrist-like bones inside.',
    'It had a neck, so it could turn its head. No ordinary fish can do that.',
    'Scientists predicted which rocks should hold a fish like this, went there, and found it.',
    'Close relatives of this fish gave rise to every four-limbed animal, including you.'] },
  { id: 'eurypterus', name: 'Eurypterus', say: 'yoo-RIP-ter-us', means: 'Wide wing', g: 'bug', from: 432, to: 418, place: 'North America and Europe', size: .2, dim: 'long', mass: 'Unknown', diet: 'Worms and small animals', scene: 'reef', facts: [
    'This sea scorpion rowed through the water with a pair of paddle-shaped legs.',
    'It’s the state fossil of New York, which was a shallow, salty sea at the time.',
    'It was related to spiders and scorpions but had no venomous sting.',
    'Thousands have been found. Many are empty skins they shed as they grew.'] },
  { id: 'jaekelopterus', name: 'Jaekelopterus', say: 'YAY-kel-OP-ter-us', means: 'Jaekel’s wing', g: 'bug', from: 408, to: 393, place: 'Germany and Wyoming', size: 2.5, dim: 'long', mass: 'Unknown', diet: 'Fish and other sea scorpions', scene: 'sea', facts: [
    'This sea scorpion was longer than a tall person. Its claw alone was 46 cm.',
    'It’s one of the biggest arthropods that ever lived. That’s the group with insects, spiders and crabs.',
    'It probably hunted in rivers and estuaries, not the open sea.',
    'We know how big it was mainly from one giant claw found in a German quarry.'] },
  { id: 'endoceras', name: 'Endoceras', say: 'en-DOSS-er-us', means: 'Inner horn', g: 'sea', from: 470, to: 445, place: 'North America and Europe', size: 5.5, dim: 'long', mass: 'Unknown', diet: 'Smaller sea animals', scene: 'reef', facts: [
    'Picture a squid living inside a giant ice-cream cone. The shell could be over 5 metres long.',
    'It was one of the biggest animals on Earth in its day, before fish got large.',
    'Its shell had gas-filled rooms inside that helped it float.',
    'Its living cousins include squid, octopuses and the nautilus.'] },
  { id: 'trilobite', name: 'Trilobites', say: 'TRY-loh-bites', means: 'Three lobes', g: 'bug', from: 521, to: 252, place: 'Seas worldwide', size: .06, dim: 'long (most were 3 to 10 cm)', mass: 'A few grams', diet: 'Scraps, algae and small prey', scene: 'reef', facts: [
    'They lasted almost 270 million years, far longer than the big dinosaurs did.',
    'Their eyes had lenses made of calcite, the same mineral found in limestone.',
    'Many could curl into a tight ball when threatened, like a modern woodlouse.',
    'Over 20,000 species are known. The biggest was about 70 cm long.'] },
  { id: 'anomalocaris', name: 'Anomalocaris', say: 'a-NOM-a-loh-CARE-iss', means: 'Abnormal shrimp', g: 'sea', from: 520, to: 499, place: 'Canada, China and beyond', size: .38, dim: 'long', mass: 'Unknown', diet: 'Soft swimming animals', scene: 'reef', facts: [
    'Its parts were first named as three separate animals: a shrimp, a jellyfish and a sponge.',
    'Close relatives had eyes with 16,000 lenses each, sharper than nearly any insect today.',
    'It was one of the first big hunters on Earth, when most animals were finger-sized.',
    'Its mouth was a ring of hard plates, a bit like a slice of pineapple.'] },
  { id: 'opabinia', name: 'Opabinia', say: 'OH-pa-BIN-ee-a', means: 'Named after Opabin Pass', g: 'sea', from: 510, to: 505, place: 'Canada', size: .07, dim: 'long', mass: 'A few grams', diet: 'Small soft animals', scene: 'reef', facts: [
    'It had five eyes and a long nose like a vacuum hose with a claw on the end.',
    'When scientists first saw its reconstruction in 1972, the room burst out laughing.',
    'It used its bendy trunk to grab food and pass it back to its mouth, like an elephant.',
    'Its mouth faced backwards, underneath its head.'] },
  { id: 'hallucigenia', name: 'Hallucigenia', say: 'huh-LOO-si-JEE-nee-a', means: 'Like a dream', g: 'sea', from: 518, to: 505, place: 'Canada and China', size: .03, dim: 'long', mass: 'Under a gram', diet: 'Possibly soft sea life', scene: 'reef', facts: [
    'It was so strange that scientists first drew it upside down and back to front.',
    'They thought its spines were legs. Those spines were really armour along its back.',
    'In 2015 they finally found its face: two simple eyes and what looked like a smile.',
    'Its closest living relatives are velvet worms, which still creep through rainforests.'] },
  { id: 'tullimonstrum', name: 'Tully monster', say: 'Tullimonstrum: TULL-ee-MON-strum', means: 'Tully’s monster', g: 'sea', from: 309, to: 307, place: 'Illinois, USA', size: .3, dim: 'long', mass: 'Unknown', diet: 'Unknown', scene: 'sea', facts: [
    'Nobody knows what it was. Scientists still can’t agree if it even had a backbone.',
    'Its eyes sat on the ends of a stiff bar sticking out from its body.',
    'A fossil collector called Francis Tully found the first one in the 1950s.',
    'It’s the state fossil of Illinois and has never been found anywhere else.'] },

  { id: 'meganeura', name: 'Meganeura', say: 'MEG-a-NEW-ra', means: 'Large-veined', g: 'bug', from: 305, to: 299, place: 'France', size: .68, dim: 'wingspan', vis: .52, mass: 'Unknown', diet: 'Other insects and small animals', scene: 'swamp', facts: [
    'Imagine a dragonfly with the wingspan of a crow. This was the top hunter in the sky.',
    'It lived about 80 million years before anything with a backbone learned to fly.',
    'The air may have held much more oxygen then, which could have helped insects grow huge.',
    'Coal miners’ tunnels in France led to its discovery in the 1880s.'] },
  { id: 'arthropleura', name: 'Arthropleura', say: 'ar-throw-PLOO-ra', means: 'Jointed ribs', g: 'bug', from: 346, to: 290, place: 'North America and Europe', size: 2.5, dim: 'long', mass: 'About 50 kg', diet: 'Probably dead plants', scene: 'swamp', facts: [
    'A millipede relative as long as a car is wide, and then some: about 2.5 metres.',
    'Its head was a mystery until 2024, when scans showed young ones had eyes on stalks.',
    'It left footprints in Scotland that look like tiny tractor tracks.',
    'With few big land predators around, there wasn’t much that could threaten it.'] },
  { id: 'palaeodictyoptera', name: 'Six-winged insects', say: 'Palaeodictyoptera: PAL-ee-oh-DIK-tee-OP-ter-a', means: 'Old net wings', g: 'bug', from: 320, to: 252, place: 'Worldwide', size: .55, dim: 'wingspan (the largest)', vis: .5, mass: 'Unknown', diet: 'Plant juices', scene: 'swamp', facts: [
    'They looked like they had six wings: four big ones and a small extra pair in front.',
    'They used a sharp beak like a drinking straw to suck juice out of plants.',
    'Many had bold stripes and spots on their wings that still show up in fossils.',
    'They were some of the first plant-eating insects, and they vanished in the Great Dying.'] },
  { id: 'haidomyrmex', name: 'Hell ant', say: 'Haidomyrmex: HI-doh-MUR-mex', means: 'Ant of Hades', g: 'bug', from: 100, to: 98, place: 'Myanmar', size: .008, dim: 'long (roughly)', mass: 'A few milligrams', diet: 'Other insects', scene: 'dusk', facts: [
    'Its jaws snapped upwards like a pair of scythes. No living ant hunts that way.',
    'One hell ant was trapped in amber in the act of catching its prey, 99 million years ago.',
    'Some species had a horn on the forehead to pin victims against their jaws.',
    'Hell ants are some of the oldest ants known. They crawled around the feet of dinosaurs.'] },
  { id: 'titanomyrma', name: 'Titanomyrma', say: 'tie-TAN-oh-MUR-ma', means: 'Titan ant', g: 'bug', from: 50, to: 47, place: 'Germany and Wyoming', size: .055, dim: 'long (queens)', mass: 'Unknown', diet: 'Unknown', scene: 'fern', facts: [
    'Queens of this ant were as big as a hummingbird, with wings about 15 cm across.',
    'It’s the largest ant ever discovered, alive or extinct.',
    'It turned up in both Germany and Wyoming, a clue that land once linked the continents.',
    'It lived in an unusually warm world, when crocodile relatives basked near the Arctic.'] },
  { id: 'pseudopulex', name: 'Giant flea', say: 'Pseudopulex: SOO-doh-PYOO-lex', means: 'False flea', g: 'bug', from: 165, to: 125, place: 'China', size: .02, dim: 'long', mass: 'Under a gram', diet: 'Blood', scene: 'fern', facts: [
    'It was up to ten times the length of a modern flea.',
    'It couldn’t jump. Its legs were built for clinging on, not leaping.',
    'It may have fed on feathered dinosaurs or pterosaurs, but nobody has proved it.',
    'Its long mouthparts had saw-like edges for getting through thick skin.'] },

  { id: 'dimetrodon', name: 'Dimetrodon', say: 'die-MET-roh-don', means: 'Two sizes of teeth', g: 'beast', from: 295, to: 272, place: 'USA and Germany', size: 3.2, dim: 'long', mass: 'Up to 250 kg', diet: 'Fish and other animals', scene: 'desert', facts: [
    'It looks like a dinosaur, but it’s more closely related to you.',
    'It died out about 40 million years before the first dinosaurs appeared.',
    'It ate sharks. Freshwater sharks were a common snack in Permian Texas.',
    'Nobody is sure what the sail was for. Showing off is a favourite idea.'] },
  { id: 'diplocaulus', name: 'Diplocaulus', say: 'DIP-loh-KAW-lus', means: 'Double stalk', g: 'beast', from: 306, to: 255, place: 'North America and Morocco', size: 1, dim: 'long', mass: 'Unknown', diet: 'Fish and small animals', scene: 'reef', facts: [
    'This amphibian had a head shaped like a boomerang.',
    'Wind-tunnel tests suggest its head worked like an underwater wing, giving it quick lift.',
    'Babies started out with normal-looking heads. The “horns” grew out sideways with age.',
    'A head that wide would also have made it very awkward to swallow.'] },
  { id: 'inostrancevia', name: 'Inostrancevia', say: 'in-oh-stran-SAY-vee-a', means: 'Named after Aleksandr Inostrantsev', g: 'beast', from: 259, to: 252, place: 'Russia and Southern Africa', size: 3, dim: 'long', mass: 'About 300 kg', diet: 'Meat', scene: 'desert', facts: [
    'It had sabre teeth over 200 million years before sabre-toothed cats.',
    'It was the size of a tiger and the top hunter just before the biggest extinction ever.',
    'It’s closer to mammals than to reptiles, even though it looks like a lizard-wolf.',
    'Fossils from Russia and South Africa show it spread right across the supercontinent Pangaea.'] },
  { id: 'lystrosaurus', name: 'Lystrosaurus', say: 'LIS-troh-SORE-us', means: 'Shovel lizard', g: 'beast', from: 255, to: 248, place: 'South Africa, India, Antarctica', size: 1, dim: 'long', mass: 'About 50 to 90 kg', diet: 'Plants', scene: 'desert', facts: [
    'It survived the Great Dying, when around 90% of ocean species vanished.',
    'Afterwards it was so common that it makes up most of the fossils in some rocks.',
    'Finding it in Africa, India and Antarctica helped prove the continents were once joined.',
    'Growth marks in its tusks hint that it could slow its body down, a bit like hibernating.'] },
  { id: 'tanystropheus', name: 'Tanystropheus', say: 'TAN-ee-STROH-fee-us', means: 'Long vertebra', g: 'beast', from: 247, to: 237, place: 'Europe, Middle East, China', size: 5.5, dim: 'long', mass: 'About 130 kg', diet: 'Fish and squid', scene: 'reef', facts: [
    'Its neck was longer than its body and tail put together.',
    'That enormous neck had only 13 bones, each one stretched out like a rod.',
    'Two fossils show necks bitten clean through. A long neck was a risky target.',
    'Its bones were first mistaken for the wing bones of a flying reptile.'] },
  { id: 'titanoboa', name: 'Titanoboa', say: 'tie-TAN-oh-BOH-a', means: 'Titanic boa', g: 'beast', from: 60, to: 58, place: 'Colombia', size: 13, dim: 'long', vis: 6, mass: 'About 1.1 tonnes', diet: 'Probably mostly fish', scene: 'swamp', facts: [
    'This snake was as long as a bus and weighed as much as a small car.',
    'It was found in a coal mine, where its backbones were first labelled as crocodile.',
    'Snakes rely on heat, so a snake this size suggests the tropics were hotter than today.',
    'It appeared only a few million years after the big dinosaurs disappeared.'] },
  { id: 'gastornis', name: 'Gastornis', say: 'gas-TOR-niss', means: 'Gaston’s bird', g: 'beast', from: 56, to: 45, place: 'Europe, Asia, North America', size: 2, dim: 'tall', vis: 1.7, mass: 'About 150 kg', diet: 'Plants, seeds and fruit', scene: 'fern', facts: [
    'With a beak like an axe, it was long thought to hunt tiny horses. It really ate plants.',
    'Chemistry in its bones gave away its diet: no signs of eating meat.',
    'Its nearest living relatives are ducks, geese and chickens.',
    'Eggs thought to be from Gastornis were even longer than an ostrich’s. Shell pieces turn up in southern France.'] },
  { id: 'paraceratherium', name: 'Paraceratherium', say: 'PA-ra-SEH-ra-THEER-ee-um', means: 'Near the hornless beast', g: 'beast', from: 34, to: 23, place: 'Asia', size: 7.4, dim: 'long', mass: '15 to 20 tonnes', diet: 'Leaves and twigs', scene: 'plain', facts: [
    'It was a rhino relative as heavy as three or four elephants.',
    'Its shoulder was nearly 5 metres high. You could have walked under its belly.',
    'It had no horn at all. It browsed on treetops like a giraffe.',
    'It’s one of the largest land mammals that ever lived.'] },
  { id: 'megatherium', name: 'Megatherium', say: 'MEG-a-THEER-ee-um', means: 'Great beast', g: 'beast', from: 5, to: .012, place: 'South America', size: 6, dim: 'long', vis: 3.6, mass: 'About 4 tonnes', diet: 'Plants', scene: 'plain', facts: [
    'It was a sloth the size of an elephant.',
    'It could rear up on its back legs, using its tail as a third leg, to reach high branches.',
    'It walked on the sides of its feet because its claws were so long.',
    'Young Charles Darwin dug up giant sloth fossils on his voyage aboard the Beagle.'] },
  { id: 'glyptodon', name: 'Glyptodon', say: 'GLIP-toh-don', means: 'Carved tooth', g: 'beast', from: 2.5, to: .011, place: 'South America', size: 3, dim: 'long', mass: 'About 1 tonne', diet: 'Grass and plants', scene: 'plain', facts: [
    'Think of an armadillo the size of a small car.',
    'Its shell was built from more than 1,000 bony tiles, each about 2.5 cm thick.',
    'DNA confirms it: glyptodonts were true armadillos, just enormous ones.',
    'Early people in South America lived alongside it, and hunted its relatives.'] },
  { id: 'smilodon', name: 'Smilodon', say: 'SMILE-oh-don', means: 'Knife tooth', g: 'beast', from: 2.5, to: .01, place: 'North and South America', size: 2, dim: 'long', mass: '160 to 400 kg', diet: 'Large animals', scene: 'plain', facts: [
    'The sabre-toothed cat wasn’t a tiger. It’s from a completely separate branch of the cat family.',
    'Its fangs reached up to 28 cm, including the root, but they could snap if it bit bone.',
    'Thousands were trapped in the sticky tar pits of La Brea, now in the middle of Los Angeles.',
    'Many had serious injuries that healed. Their group may have shared food with them.'] },
  { id: 'megaloceros', name: 'Giant deer', say: 'Megaloceros: MEG-a-LOSS-er-us', means: 'Great horn', g: 'beast', from: .4, to: .0077, place: 'Ireland to Siberia', size: 3, dim: 'long', vis: 2.8, mass: 'About 600 kg', diet: 'Grass and leaves', scene: 'ice', facts: [
    'Its antlers could spread 3.6 metres, wider than most rooms are tall.',
    'It grew those antlers from scratch every single year, then dropped them.',
    'It’s known as the Irish elk, but it wasn’t an elk and lived far beyond Ireland.',
    'People painted it on cave walls, which is how we know it had a dark shoulder hump.'] },
  { id: 'mammoth', name: 'Woolly mammoth', say: 'WOOL-ee MAM-uth', means: 'Possibly “earth horn”', g: 'beast', from: .4, to: .004, place: 'Europe, Asia, North America', size: 3, dim: 'tall', vis: 4.2, mass: 'About 6 tonnes', diet: 'Grass', scene: 'ice', facts: [
    'The last mammoths were still alive when the Great Pyramid was built.',
    'Its ears were tiny for an elephant, under 40 cm long, so it lost less heat.',
    'Under its shaggy coat was a layer of fat up to 10 cm thick.',
    'Some were frozen so well that scientists have found skin, hair and stomach contents.',
    'Its tusks could curve to over 4 metres long and carry growth rings, like a tree.'] }
];
// What kind of animal each one was, for the detail page
const KINDS = { mosasaurus: 'Sea lizard', archelon: 'Sea turtle', elasmosaurus: 'Plesiosaur, a sea reptile', deinosuchus: 'Crocodile relative', quetzalcoatlus: 'Pterosaur, a flying reptile', shonisaurus: 'Ichthyosaur, a sea reptile', basilosaurus: 'Early whale', megalodon: 'Shark', helicoprion: 'Shark-like fish', dunkleosteus: 'Armoured fish', tiktaalik: 'Fish with limb-like fins', eurypterus: 'Sea scorpion', jaekelopterus: 'Sea scorpion', endoceras: 'Shelled squid relative', trilobite: 'Sea arthropod', anomalocaris: 'Early arthropod relative', opabinia: 'Early arthropod relative', hallucigenia: 'Velvet worm relative', tullimonstrum: 'Nobody knows', meganeura: 'Dragonfly-like insect', arthropleura: 'Millipede relative', palaeodictyoptera: 'Insects', haidomyrmex: 'Ant', titanomyrma: 'Ant', pseudopulex: 'Flea-like insect', dimetrodon: 'Early mammal relative', diplocaulus: 'Amphibian-like swimmer', inostrancevia: 'Early mammal relative', lystrosaurus: 'Early mammal relative', tanystropheus: 'Long-necked reptile', titanoboa: 'Snake', gastornis: 'Flightless bird', paraceratherium: 'Hornless rhino relative', megatherium: 'Giant ground sloth', glyptodon: 'Giant armadillo', smilodon: 'Sabre-toothed cat', megaloceros: 'Deer', mammoth: 'Elephant relative' };
const byId = Object.fromEntries(CREATURES.map(c => [c.id, c]));

// Big-picture cards. Rows are [label, millions of years, optional text].
const BENDERS = [
  { t: 'T. rex lived closer in time to you than to Stegosaurus', c: '#7fc64e', rows: [['Stegosaurus to T. rex', 77], ['T. rex to you', 66]], n: 'Stegosaurus was already a fossil when T. rex was born.' },
  { t: 'Sharks are older than trees', c: '#34b2c9', rows: [['First sharks', 450], ['First trees', 390]], n: 'Early shark scales show up millions of years before the first true trees.' },
  { t: 'Big dinosaurs lasted about 550 times longer than we have so far', c: '#fd9a52', rows: [['Dinosaurs', 167], ['Our species', .3]], n: 'And one branch of dinosaurs is still here. We call them birds.' },
  { t: 'Dimetrodon missed the dinosaurs by about 40 million years', c: '#f05a3c', rows: [['Dimetrodon vanished', 272, '272 million years ago'], ['First known dinosaurs', 233, '233 million years ago']], n: 'It’s in every dinosaur toy set, but it was never a dinosaur.' },
  { t: 'Insects had the sky to themselves for about 100 million years', c: '#8fae5f', rows: [['Insects', 325], ['Pterosaurs', 220], ['Birds', 150], ['Bats', 52]], n: 'Bars show how long ago each group first took flight.' },
  { t: 'Stegosaurus probably never saw grass', c: '#ffe04a', rows: [['Stegosaurus appeared', 155], ['First known grasses', 100]], n: 'Ferns, cycads and conifers covered the ground instead.' },
  { t: 'Trilobites outlasted the big dinosaurs by about 100 million years', c: '#cf9340', rows: [['Trilobites', 269], ['Dinosaurs', 167], ['Our species', .3]], n: 'Bars show how long each one survived.' },
  { t: 'If Earth’s history were one day, dinosaurs would arrive at 10:46 pm', c: '#a04fb0', rows: [['First dinosaurs', 233, '10:46 pm'], ['Asteroid hits', 66, '11:39 pm'], ['Our species', .3, '6 seconds to midnight']], n: 'Bars show how much of the day was left.' },
  { t: 'The Great Dying was far worse than the asteroid', c: '#67a599', rows: [['Permian, 252 million years ago', 90, 'about 90% of sea species'], ['Asteroid, 66 million years ago', 75, 'about 75% of all species']], n: 'Huge volcanic eruptions in Siberia are the main suspect.' }
];

const MYTHS = [
  ['All dinosaurs were huge.', false, 'Many were smaller than a chicken. Some weighed under a kilogram.'],
  ['Birds are living dinosaurs.', true, 'They evolved from small feathered dinosaurs, so the family never fully died out.'],
  ['Pterosaurs were flying dinosaurs.', false, 'They were close cousins on a separate branch of the family tree.'],
  ['T. rex couldn’t see you if you stood still.', false, 'Its eyes faced forward and its vision was probably excellent.'],
  ['Some dinosaurs lived in the Arctic.', true, 'Fossils in Alaska show they coped with months of winter darkness.'],
  ['Humans and T. rex lived at the same time.', false, 'They missed each other by about 66 million years.'],
  ['Flowers were around with the dinosaurs.', true, 'Flowering plants spread in the Cretaceous, so Triceratops walked among them.'],
  ['The asteroid killed every dinosaur.', false, 'Birds made it through, and there are over 10,000 species of them today.'],
  ['Early whales had four legs.', true, 'Pakicetus, about 50 million years ago, walked on land.'],
  ['Mammals only appeared after the dinosaurs died.', false, 'They lived side by side for over 100 million years. Most stayed small.'],
  ['Fossils can preserve colour.', true, 'Tiny pigment structures reveal some feathered dinosaurs were ginger, black or shiny.'],
  ['Mosasaurs were dinosaurs.', false, 'They were sea lizards, related to today’s monitors and snakes.'],
  ['Some insects in amber lived beside dinosaurs.', true, 'Amber from Myanmar is about 99 million years old and full of insects.'],
  ['Fossil poo has a scientific name.', true, 'It’s called a coprolite, and it shows what animals ate.']
];
