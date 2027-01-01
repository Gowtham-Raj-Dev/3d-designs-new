/** Topic pages (/<slug>/): a hand-picked set of models around one thing people search for. */
import { FURNITURE_TOPICS, MAIN_FURNITURE } from "./furniture";
import { MAIN_MIXED, MIXED_TOPICS } from "./mixed-topics";

export interface Topic { slug: string; short: string; title: string; meta: string; intro: string; text: string[]; ids: string[]; faq: { q: string; a: string }[] }

const PICKED: Topic[] = [
  {
    slug: "free-animated-glb-models", short: "Animated GLB models", title: "Free Animated GLB Models",
    meta: "Free animated GLB models: people, animals, trains and festive things with walk, run, idle and more inside one file. Play each clip, then download.",
    intro: "These GLB files have their animations inside. Play every clip in the browser first, then download the one you want. There is no login.",
    text: ["One GLB holds the shape, the colours and all the animation clips. In three.js, load it with GLTFLoader and play a clip with AnimationMixer. In Godot, open the file and use its AnimationPlayer. In Blender, import it as glTF 2.0 and the clips appear as actions.", "Need a model that stands still? Choose None on the model page and the file comes without any animation. That also makes it smaller."],
    ids: ["happy-new-year-2027-sign","dog-husky","fireworks-show","electric-train-engine","train-bogie","temple-bell","little-corgi","eagle","blue-whale","honey-bee","t-rex","cashier","army-general","king","orc-iron-guard","android-commander","chihuahua","owl","narwhal","scorpion","triceratops","stock-clerk","army-officer","knight-captain","orc-legion-archer","goat-neck-mech","dingo","barn-owl","shark","antlion-larva","stegosaurus","store-manager","army-sniper","archer","orc-legionary","mono-eye-racer"],
    faq: [
      { q: "Where can I download free animated GLB models?", a: "Here on 3D Designs. Every file is a direct download without an account, and you can play the clips before you save it." },
      { q: "How do I play the animation in a GLB file?", a: "In three.js, make an AnimationMixer for the loaded scene and call clipAction(clip).play(). In Godot, press play in the AnimationPlayer. Windows 3D Viewer also plays the clips." },
      { q: "Can I download the model without the animation?", a: "Yes. Press None in the action list and then download." },
      { q: "Are they free for commercial use?", a: "Yes. The animated models on this page are free in personal and paid work, and credit is optional." },
    ],
  },
  {
    slug: "glb-characters", short: "GLB characters", title: "Free GLB Characters with Animations",
    meta: "Free GLB character download: workers, heroes, kids, chefs, knights and more with walk, run and idle animations. Low poly, rigged, no login needed.",
    intro: "People of every kind as GLB files, each with its own set of moves. Open one, see it walk, and download it directly.",
    text: ["The characters are low poly and rigged, so they load fast in a web page and in a phone game. They share one style and stand well next to each other.", "For a video, use Save as video on the model page. You get the character on a green screen or a colour, in 16:9 or 9:16, without opening a 3D program."],
    ids: ["cashier","army-general","king","android-commander","stock-clerk","army-officer","knight-captain","goat-neck-mech","store-manager","army-sniper","archer","mono-eye-racer","grandma-shopper","combat-engineer","footman","robo-cat-helper","schoolkid-with-snack","combat-medic","heavy-warrior","tin-toy-robot","shoplifter","machine-gunner","peasant-militia","tread-trooper-bot","office-lady","recon-scout","priestess","truck-titan","food-courier","rifleman","royal-scout","weld-arm-bot","accountant","assault-team-leader","court-crossbowman","company-ceo","black-ops-operator","court-jester","it-engineer","convict-commando","crowned-princess","office-intern","drop-zone-paratrooper","prince","office-manager","field-radio-operator","fairy-godmother","receptionist"],
    faq: [
      { q: "Where can I download GLB characters for free?", a: "On this page. Every character is a direct GLB download with no account." },
      { q: "Do the characters come with animations?", a: "Yes. Most have walk, run, idle and a few special moves. The model page lists and plays every clip." },
      { q: "Can I use them in Unity, Godot or three.js?", a: "Yes. Godot and three.js read GLB directly. In Unity, add the free glTFast package first. Unreal Engine imports GLB through Interchange." },
      { q: "Can I use a character in a YouTube video?", a: "Yes, also in videos that earn money. Credit is optional." },
    ],
  },
  {
    slug: "new-year-2027-3d-models", short: "New Year 2027 3D models", title: "Free Happy New Year 2027 3D Models",
    meta: "Free Happy New Year 2027 3D models in GLB: 2027 balloons, sign, cake, gift box and countdown clock, all animated. Play them and download with no login.",
    intro: "2027 as gold, silver and rainbow balloons, on a cake, under an arch and out of a gift box. Every one moves, and every one is free.",
    text: ["For a greeting card or a thumbnail, turn the model to the angle you like and save a PNG with no background. For a video or a slide, take the GLB with its animations.", "Put a firework show behind the 2027 balloons in Blender or PowerPoint and you have a full New Year scene."],
    ids: ["happy-new-year-2027-sign", "2027-gold-balloons", "2027-flying-balloons", "2027-rainbow-balloons", "2027-silver-star-balloons", "2027-balloon-arch", "2027-marquee-lights", "new-year-cake-2027", "2027-surprise-gift", "new-year-countdown-clock", "fireworks-show", "new-year-balloon-bunch", "party-popper", "disco-ball"],
    faq: [
      { q: "Where can I get a Happy New Year 2027 3D model for free?", a: "Here. The 2027 sign, balloons, cake, gift box and countdown clock are free GLB files with no login." },
      { q: "Can I use the 2027 models in a paid design or a video?", a: "Yes. They are free for personal and commercial work, and credit is optional." },
      { q: "How do I get a 2027 picture with no background?", a: "Open the model, drag it to the angle you want and press Picture (PNG). The image has a clear background." },
    ],
  },
  {
    slug: "firework-3d-models", short: "Firework and cracker 3D models", title: "Free Firework and Cracker 3D Models",
    meta: "Free animated firework 3D models in GLB: rocket, flower pot, ground chakra, sparkler, cracker string and sky shots for Diwali and New Year videos.",
    intro: "Crackers for Deepavali and New Year that light up, spin and burst, with no smoke and no noise. The sparks are part of the model.",
    text: ["Flower pot, ground chakra and red cracker strings are part of every Indian Deepavali, yet hard to find as 3D files. We built these from scratch.", "The sparks are small glowing shapes, not a browser effect, so they also move in Blender, Godot, Unity and PowerPoint. For a stronger glow, add bloom in your program."],
    ids: ["fireworks-show", "firework-rocket", "flower-pot-cracker", "ground-chakra", "sparkler", "kid-with-sparkler", "cracker-garland", "cracker-bomb", "party-popper"],
    faq: [
      { q: "Is the explosion inside the GLB file?", a: "Yes. Launch, burst and fountain are normal animation clips, with every spark as a moving part of the model." },
      { q: "Can I use them in a Diwali video?", a: "Yes, for free, also in videos that earn money." },
    ],
  },
  {
    slug: "number-3d-models", short: "3D numbers 0 to 9", title: "Free 3D Number Models from 0 to 9",
    meta: "Free 3D numbers 0 to 9, each as its own GLB: number characters that walk and dance, and shiny foil number balloons. Play and download with no login.",
    intro: "One, two, three and all the others, each as a separate file. Choose the characters with faces for children's videos, or the foil balloons for birthdays and countdowns.",
    text: ["All digits of one style share the same height and thickness, so you can set any age, date or score by placing them side by side.", "The characters walk, wave, dance and jump, which makes them handy for counting songs and maths lessons."],
    ids: [...Array.from({ length: 10 }, (_, n) => `number-${n}-character`), ...Array.from({ length: 10 }, (_, n) => `number-${n}-balloon`), "numbers-0-to-9"],
    faq: [
      { q: "Is each number a separate model?", a: "Yes. There are 20 separate GLB files, ten characters and ten balloons, and one more with all the digits together." },
      { q: "Can I change the colour of a number?", a: "Yes. Open the GLB in Blender, choose the material and change its base colour." },
    ],
  },
  {
    slug: "indian-temple-3d-models", short: "Indian temple 3D models", title: "Free Indian Temple 3D Models",
    meta: "Free Indian temple 3D models in GLB: Thanjavur Big Temple, Konark, Hampi chariot, gopuram and Nandi. Preview in 3D and download with no login.",
    intro: "South Indian temple towers, the sun temple of Konark, the stone chariot of Hampi and the pillars that sing. Turn each one in 3D, then download the GLB.",
    text: ["You get whole temples for a wide shot, and single pieces such as a flag post, a bell or a carved wheel for a close-up.", "The stone uses photo textures, so the models hold up in daylight and in evening light. Try both skies on the model page."],
    ids: ["thanjavur-big-temple", "temple-gopuram", "konark-temple", "sabarimala-temple", "stone-chariot", "musical-pillar-hall", "musical-pillar", "konark-wheel", "stone-horse", "thanjavur-nandi", "temple-flag-post", "temple-bell", "brass-oil-lamp", "konark-sun-temple-hall", "konark-sun-wheel-carved", "konark-stone-war-horse"],
    faq: [
      { q: "Which temples can I download?", a: "Thanjavur Big Temple, the Konark Sun Temple, Sabarimala, a Tamil gopuram, and the stone chariot and musical pillar hall of Hampi." },
      { q: "Can I use them in a video about temples?", a: "Yes, for free, also in videos that earn money." },
    ],
  },
  {
    slug: "train-3d-models", short: "Train 3D models", title: "Free Train 3D Models (GLB)",
    meta: "Free train 3D models in GLB: electric and red engines, coach, bogie, wheels, pantograph and track. See the parts move, then download with no login.",
    intro: "Engines, a coach and the parts that keep a train on its rails. The wheels roll, the pantograph rises and the bogie turns.",
    text: ["These models were made to answer real questions, such as why train wheels are cone-shaped and why the overhead wire runs in a zigzag. That is why you'll find parts here that ordinary train packs don't have.", "Put an engine, a coach and the track together in Blender or Unity to build a full railway scene."],
    ids: ["electric-train-engine", "red-train-engine", "blue-train-coach", "train-bogie", "train-wheelset", "train-wheel", "pantograph", "pantograph-strip", "overhead-wire-mast", "zigzag-train-wire", "railway-track-ballast", "rail-joint", "rail-clip", "expansion-joint", "crushed-stones", "indian-electric-locomotive", "single-arm-pantograph", "electric-railway-zigzag-line", "railway-track-with-ballast", "railway-porcelain-insulator"],
    faq: [
      { q: "Do the train models have moving wheels?", a: "Yes. The red engine, the coach, the wheelset and the bogie have rolling wheels. Play them on the model page before you download." },
      { q: "Is there railway track too?", a: "Yes: track on ballast stones, a rail joint with fishplates, rail clips and an expansion joint." },
    ],
  },
  {
    slug: "dog-3d-models", short: "Dog 3D models", title: "Free Dog 3D Models with Animations",
    meta: "Free dog 3D models with walk, run and idle animations: husky, corgi, golden, shepherd and more. Play them in your browser and download as GLB.",
    intro: "Husky, corgi, golden, shepherd and more. The walking dogs all share four actions: walk, run, idle and give a paw.",
    text: ["The same actions are in every walking dog, so you can swap one breed for another in a game or an animation without redoing the movement.", "In the browser the dogs have real-looking fur. The GLB has smooth skin in the same colours, which keeps it light enough for a phone game."],
    ids: ["dog-husky", "dog-corgi", "dog-golden", "dog-shepherd", "dog-white", "dog-black", "dog-brown", "cool-dog"],
    faq: [
      { q: "Can the dogs walk and run?", a: "Yes. The walking dogs come with walk, run, idle and give-paw clips. The sitting dog has its own small moves." },
      { q: "Do they work in Unity and Godot?", a: "Yes. Godot opens GLB files directly. In Unity, add the free glTFast package first." },
    ],
  },
  {
    slug: "meme-3d-characters", short: "Viral meme 3D characters", title: "Free Viral Meme 3D Characters of 2026",
    meta: "Free 3D models inspired by the viral memes of 2026: Sheru Bhai, the lonely penguin, Jimothy the raccoon and more. Download as GLB with animations.",
    intro: "Our own 3D versions of the internet's favourites of 2026: Sheru Bhai, the penguin that walked away, the calm dog and the round raccoon.",
    text: ["We modelled each one from scratch for a year-end video, so there are no copied clips or pictures in the files.", "Each character has its own moves. Save a PNG with no background for a thumbnail, or take the GLB for a full animation."],
    ids: ["sheru-bhai", "penguin", "monkey", "cool-dog", "raccoon", "tomato", "balloon-67", "balloon-2026"],
    faq: [
      { q: "Is there a Sheru Bhai 3D model?", a: "Yes. Our version has the white coat, sunglasses and gold chains, and it is free to download as a GLB with animations." },
      { q: "Are these the official characters?", a: "No. They are our own fan-made models and have no link to the people behind the original memes." },
    ],
  },
  {
    slug: "science-3d-models-for-school", short: "Science 3D models for school", title: "Free Science 3D Models for School Projects",
    meta: "Free science 3D models for school projects: human eye, water molecule, prism, motor and cutaway machines. Play in the browser or add to PowerPoint.",
    intro: "Show how something works instead of only describing it. Watch a pupil open and close, split white light, or look inside a pressure cooker.",
    text: ["Every model runs in the browser, so a teacher can open a page on a smart board and play it straight away. Students can put the GLB on a slide.", "For a printed project, choose an angle and save a PNG with no background."],
    ids: ["human-eye", "water-molecule", "ice-crystal", "glass-prism", "air-molecules", "ice-water-balance", "fan-motor", "pressure-cooker-cutaway", "clay-water-pot-cutaway", "aeroplane-window-cutaway", "pressure-gauge", "wet-sand-grains", "dragon-seismoscope", "whole-lift"],
    faq: [
      { q: "How do I add a 3D model to PowerPoint?", a: "Download the GLB. In PowerPoint for Microsoft 365, choose Insert, 3D Models, This Device and pick the file. You can then turn the model on the slide." },
      { q: "Are the models free for students and teachers?", a: "Yes. There is no login, no limit and no watermark." },
    ],
  },
  {
    slug: "ancient-history-3d-models", short: "Ancient history 3D models", title: "Free Ancient History 3D Models",
    meta: "Free ancient history 3D models: Great Pyramid, Indus Valley street, Delhi iron pillar, wootz sword and stepwell. View in 3D and download as GLB.",
    intro: "The Great Pyramid and its stone sled, an Indus Valley street, the iron pillar of Delhi and the first earthquake detector.",
    text: ["The models show how things were done, not only how they looked. Water is poured in front of the pyramid sled, and a dragon drops its ball when the ground shakes.", "Use them for a history lesson, a museum screen or a documentary scene."],
    ids: ["great-pyramid", "pyramid-sled", "indus-street", "covered-drain", "brick-kiln", "ring-well", "iron-pillar", "konark-wheel", "wootz-sword", "yakhchal", "dragon-seismoscope", "palm-leaf", "chand-baori", "kallanai-dam", "bronze-lady", "chand-baori-stepwell-palace", "stepwell-zigzag-steps", "harappan-brick-street-drain", "harappan-painted-jar", "terracotta-drain-pipes", "indus-valley-relief-map"],
    faq: [
      { q: "Which civilisations are covered?", a: "Mostly ancient India, including the Indus Valley, Keezhadi and the Chola period, with models from Egypt, Persia and Han China." },
      { q: "How accurate are they?", a: "They follow published descriptions and photos of the real objects, simplified for a small file. Please check the details before using them in research." },
    ],
  },
  {
    slug: "indian-village-3d-models", short: "Indian village 3D models", title: "Free Indian Village 3D Models",
    meta: "Free Indian village 3D models in GLB: courtyard house, Toda hut, lever well, grain bin, clay and brass pots. Build your own scene, no login needed.",
    intro: "Houses, wells, pots and tools for a village scene, from a courtyard home to a grain bin and a washing stone.",
    text: ["Start with a house and a tree, add a well and a few pots, and you have the set for a story or a game level.", "The old ideas still work in 3D: the grain bin lets the oldest grain out first, and the pot-in-pot cooler opens to show the wet sand."],
    ids: ["village-house", "courtyard-house", "small-house", "toda-hut", "lever-well", "deep-well", "ooruni-pond", "kudhir-grain-bin", "uri-hanging-pot", "pot-in-pot-cooler", "water-pot", "brass-sombu", "washing-stone", "ox-yoke", "palmyra-tree", "coconut-tree", "village-well-with-pulley", "brass-kudam", "iron-water-bucket", "leather-toe-loop-sandals"],
    faq: [
      { q: "Can I build a full village scene with these?", a: "Yes. The models are built in metres, so houses, wells and pots fit together when you import them into the same scene." },
    ],
  },
  {
    slug: "boat-3d-models", short: "Boat 3D models", title: "Free Boat and Ship 3D Models",
    meta: "Free boat and ship 3D models in GLB: catamaran, kattumaram raft, wooden boat, pearl diving boat and an old trading ship. View and download free.",
    intro: "From five logs tied with rope to a trading ship that carried steel to Persia. They float, sail and rock.",
    text: ["The kattumaram is the Tamil log raft that gave the catamaran its name, and you can download both and compare them.", "Each boat has a floating movement that loops without a jump, so it can bob on your water for as long as you like."],
    ids: ["kattumaram", "sailing-catamaran", "wooden-boat", "pearl-diving-boat", "spice-route-ship", "stone-raft"],
    faq: [
      { q: "Is the water included?", a: "Not as a sea. Some models have a small patch of water; for open water, use the water material of your own engine." },
    ],
  },
  {
    slug: "lift-elevator-3d-models", short: "Lift and elevator 3D models", title: "Free Lift and Elevator 3D Models",
    meta: "Free lift and elevator 3D models in GLB: full lift, cabin with safety brake, motor, governor, door lock and buffer. See how each part works.",
    intro: "A complete working lift and each of its parts: motor, brake, governor, door lock and buffer. Play them to see why a lift doesn't fall.",
    text: ["Start with the whole lift to see how the cabin and the counterweight move together. Then open the single parts for a closer look.", "Otis's safety hoist of 1854, the idea that made tall buildings possible, is here too."],
    ids: ["whole-lift", "lift-cabin", "lift-motor", "lift-governor", "lift-door-lock", "lift-buffer", "otis-safety-hoist-1854", "scissor-lift"],
    faq: [
      { q: "Can I show how a lift's safety brake works?", a: "Yes. The lift cabin has an action where it falls and its wedges grip the rails. The speed governor shows what sets the brake off." },
    ],
  },
  {
    slug: "tree-3d-models", short: "Tree 3D models", title: "Free Tree 3D Models (GLB)",
    meta: "Free tree 3D models in GLB with wind animation: coconut, mango, palmyra, date palm, pine and green trees. Preview in 3D and download, no login.",
    intro: "Coconut, mango, palmyra, date palm and pine trees that sway in the wind.",
    text: ["The sway loops cleanly, so you can repeat a tree across a field and start each copy at a different time for a natural look.", "The palmyra and the coconut tree are hard to find in Western asset packs, and they place a scene in South India at once."],
    ids: ["coconut-tree", "mango-tree", "palmyra-tree", "date-palm", "green-tree", "snowy-pine-tree"],
    faq: [
      { q: "Are the trees light enough for a game?", a: "Each model page shows the triangle count and the file size. For a whole forest, make a simpler copy in Blender for the trees far away." },
    ],
  },
  {
    slug: "christmas-3d-characters", short: "Christmas 3D characters", title: "Free Christmas 3D Characters",
    meta: "Free Christmas 3D characters in GLB: a caroler, a tree seller, a gingerbread baker, a nutcracker and more, all animated. Download with no login.",
    intro: "A whole winter market: someone sells the tree, someone bakes the gingerbread and someone carries far too many presents.",
    text: ["All eight share one style, so you can place them together as a Christmas market scene.", "For a greeting video, let them walk in one after another, then use their special move at the end."],
    ids: ["fir-tree-seller", "gift-pile-dad", "gingerbread-baker", "christmas-market-caroler", "nutcracker-busker", "cocoa-stall-girl", "rink-skater", "kettle-volunteer", "snowy-pine-tree"],
    faq: [
      { q: "Can I use them in a Christmas card or advert?", a: "Yes, for free, also for a business. For a card, turn the character on its page and save a PNG with no background." },
    ],
  },
  {
    slug: "halloween-3d-characters", short: "Halloween 3D characters", title: "Free Halloween 3D Characters",
    meta: "Free Halloween 3D characters with animations: witch, sheet ghost, mummy, vampire, werewolf and pumpkin scarecrow. Preview and download as GLB.",
    intro: "A witch, a ghost under a bed sheet, a mummy, a vampire and their friends. Spooky, but fine for children.",
    text: ["Each one walks, runs, attacks and falls over, so they work as party guests or as enemies in a game.", "Try the evening sky on a model page for a quick Halloween picture."],
    ids: ["night-witch", "sheet-ghost", "pumpkin-scarecrow", "tomb-mummy", "vampire-countess", "werewolf-captain", "stitched-brute", "cleaver-butcher", "skull-deer", "bat"],
    faq: [
      { q: "Are these characters too scary for kids?", a: "No. They have big eyes and toy-like shapes, with no blood." },
    ],
  },
  {
    slug: "doctor-hospital-3d-characters", short: "Doctor and hospital 3D characters", title: "Free Doctor and Hospital 3D Characters",
    meta: "Free doctor, nurse, surgeon, paramedic and patient 3D characters in GLB with walk, idle and special animations. No login, free for any project.",
    intro: "Surgeon, doctor, nurse, paramedic, pharmacist and the patient they all look after.",
    text: ["Use them to explain a hospital visit to children, or to fill a clinic game with staff.", "They have the same skeleton style and size as the office and airport people, so visitors can walk in too."],
    ids: ["white-coat-doctor", "chief-surgeon", "ward-nurse", "paramedic", "pharmacist", "ward-patient", "ward-orderly", "hospital-director", "combat-medic", "human-eye"],
    faq: [
      { q: "Can I use the doctor in a health video?", a: "Yes. The model is free for videos, posters and apps, also commercial ones." },
    ],
  },
  {
    slug: "school-3d-characters", short: "School and teacher 3D characters", title: "Free School, Teacher and Student 3D Characters",
    meta: "Free school 3D characters in GLB: teachers, students, a principal and a band drummer, each with walk, run and idle animations. No login needed.",
    intro: "Teachers with a globe and a paint palette, pupils with paper planes and pencils, and the principal with the bell.",
    text: ["They suit lesson videos, school websites and learning games.", "Add a character to a slide: PowerPoint opens the GLB and plays its movement."],
    ids: ["class-teacher", "art-teacher", "homeroom-teacher", "school-principal", "schoolboy", "schoolgirl", "student-with-pencil", "schoolkid-with-snack", "backpack-pupil", "band-drummer", "cheerleader"],
    faq: [
      { q: "Can teachers use these in class?", a: "Yes, for free and without an account." },
    ],
  },
  {
    slug: "office-3d-characters", short: "Office 3D characters", title: "Free Office Worker 3D Characters",
    meta: "Free office 3D characters: CEO, accountant, IT engineer, receptionist and more, with up to 28 animations such as talk, wave and sit. GLB download.",
    intro: "The whole office, from the new intern to the CEO. The first eight can talk, wave, point, sit and give a speech.",
    text: ["These are the models with the most moves for presentations and explainer videos: the accountant alone has 28 clips.", "Talk clips come in several moods, so a dialogue between two of them doesn't repeat itself."],
    ids: ["accountant", "company-ceo", "it-engineer", "office-intern", "office-manager", "receptionist", "sales-rep", "security-guard", "hr-director", "project-manager", "call-centre-agent", "bow-tie-secretary"],
    faq: [
      { q: "Which characters can talk?", a: "The accountant, CEO, IT engineer, intern, office manager, receptionist, sales rep and security guard have talk clips. The body moves; the mouth is part of the texture." },
    ],
  },
  {
    slug: "firefighter-3d-characters", short: "Firefighter 3D characters", title: "Free Firefighter 3D Characters",
    meta: "Free firefighter 3D characters in GLB: fire chief, ladder firefighter, rescue captain, water rescuer and more, all rigged and animated.",
    intro: "A complete crew: the chief with a megaphone, the ladder, the axe, the extinguisher and the water rescue.",
    text: ["Made for fire safety lessons, children's games and station open days.", "Each member holds a different tool, so you can show who does what at a fire."],
    ids: ["firefighter", "fire-chief", "ladder-firefighter", "forcible-entry-firefighter", "extinguisher-operator", "rescue-captain", "water-rescuer", "hazmat-technician", "probie-firefighter"],
    faq: [
      { q: "Can I use them in a fire safety video?", a: "Yes. They are free for training material, videos and print." },
    ],
  },
  {
    slug: "chef-restaurant-3d-characters", short: "Chef and restaurant 3D characters", title: "Free Chef and Restaurant 3D Characters",
    meta: "Free chef, waitress, bartender and pizza maker 3D characters in GLB with animations. Use them in games, menus and food videos, no login needed.",
    intro: "Everyone from the kitchen to the table: chefs, a pizza maker, a waitress, a bartender and one happy guest.",
    text: ["Good for a cooking game, a menu screen or a food channel's opening.", "Turn a chef to the angle you like and save a PNG with no background for a logo or a thumbnail."],
    ids: ["head-chef", "executive-chef", "sous-chef", "pizzaiolo", "waitress", "bartender", "dishwasher", "restaurant-floor-manager", "restaurant-guest", "hot-dog-vendor", "gingerbread-baker", "market-baker"],
    faq: [
      { q: "Can my restaurant use a chef model in its logo?", a: "Yes, commercial use is free. The same model is open to everyone, so you can't claim it as only yours." },
    ],
  },
  {
    slug: "construction-worker-3d-characters", short: "Construction worker 3D characters", title: "Free Construction Worker 3D Characters",
    meta: "Free construction worker 3D characters: engineer, bricklayer, welder, carpenter, painter and crane operator with animations. Download as GLB.",
    intro: "The people of a building site, each with their own tool: brick, plan, mask, roller, rod and crane hook.",
    text: ["Use them for site safety videos, building games or a company presentation.", "They wear different helmets, so roles are easy to tell apart from far away."],
    ids: ["site-engineer", "site-foreman", "bricklayer", "carpenter", "welder", "house-painter", "crane-operator", "land-surveyor", "scissor-lift", "crushed-stones"],
    faq: [
      { q: "Do they work in a safety training?", a: "Yes. They are free for training, also inside a company." },
    ],
  },
  {
    slug: "viking-knight-3d-characters", short: "Viking and knight 3D characters", title: "Free Viking and Knight 3D Characters",
    meta: "Free Viking and medieval knight 3D characters, rigged and animated: king, archer, berserker, longship captain and more. GLB download, no login.",
    intro: "Two worlds that meet well in a game: the king's castle and the longship crew.",
    text: ["All of them are rigged with the same seven basic moves, which makes them easy to swap in a game engine.", "Add the orcs from Monsters and the traders from Fantasy and you have a full cast."],
    ids: ["knight-captain", "king", "lady-knight", "archer", "footman", "heavy-warrior", "longship-captain", "berserker", "axe-thrower", "torch-raider", "wolf-queen", "boar-helm-spearman", "mead-maiden"],
    faq: [
      { q: "Are they low poly?", a: "Yes, from about 1,500 to 4,500 triangles each, with one texture." },
    ],
  },
  {
    slug: "farm-3d-models", short: "Farm 3D models", title: "Free Farm Animal and Farmer 3D Models",
    meta: "Free farm 3D models with animations: cow, sheep, pig, goat, rooster and the farmers who look after them. View in 3D and download as GLB.",
    intro: "Cows, sheep, pigs and hens, with the farmers, the shepherd and the tractor driver.",
    text: ["The animals share one round cartoon style, and the farmers fit next to them.", "Loop the idle clips with different start times and a field of cows looks alive."],
    ids: ["holstein-cow", "highland-cow", "bull", "calf", "sheep", "lamb", "goat", "pig", "piglet", "rooster", "chick", "farm-owner", "shepherd-with-crook", "tractor-driver", "pumpkin-grower", "corn-harvester"],
    faq: [
      { q: "Do the farm animals walk?", a: "Yes. All of them have walk and idle clips, plus an attack and a fall for games." },
    ],
  },
  {
    slug: "kids-3d-characters", short: "Kids 3D characters", title: "Free Kids 3D Characters with Animations",
    meta: "Free kids 3D characters in GLB: a child with a ball, a dino hood, a teddy, a pinwheel and more. Animated and free for videos and games.",
    intro: "Children with a ball, a teddy, a bug net and a dinosaur hood, all ready to run.",
    text: ["They work well in nursery rhyme videos, storybooks and games for small children.", "Each one has walk, run, idle and a special move with the toy in hand."],
    ids: ["dino-hood-kid", "teddy-girl", "ball-kid", "pinwheel-girl", "bug-net-girl", "toy-truck-kid", "backpack-pupil", "bottle-baby", "schoolboy", "schoolgirl"],
    faq: [
      { q: "Can I use them in a kids YouTube channel?", a: "Yes. You can use them in videos that earn money, with no credit needed." },
    ],
  },
];
/** The ones with a picture on the front page; the others follow as links. */
export const HOME_TOPICS = ["new-year-2027-3d-models", "glb-characters", "free-animated-glb-models", "firework-3d-models", "number-3d-models", "emoji-3d-icons", "medieval-3d-models", "asia-3d-flags", "farm-3d-models", "doctor-hospital-3d-characters", "train-3d-models", "indian-temple-3d-models", "halloween-3d-characters", "science-3d-models-for-school", "meme-3d-characters"];
/** All topic pages: the hand-picked ones above, then the mixed models and the furniture. */
export const TOPICS: Topic[] = [...PICKED, ...MIXED_TOPICS, ...FURNITURE_TOPICS];
/** The ones linked from the footer of every page. */
export const FOOT_TOPICS = [...PICKED, ...MIXED_TOPICS.filter((t) => MAIN_MIXED.includes(t.slug)), ...FURNITURE_TOPICS.filter((t) => MAIN_FURNITURE.includes(t.slug))];
export const isFurniture = (slug: string) => FURNITURE_TOPICS.some((t) => t.slug === slug);
