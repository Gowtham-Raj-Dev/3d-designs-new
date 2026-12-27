/** Topic pages (/<slug>/): a hand-picked set of models around one thing people search for. */
export interface Topic { slug: string; short: string; title: string; meta: string; intro: string; text: string[]; ids: string[]; faq: { q: string; a: string }[] }

export const TOPICS: Topic[] = [
  {
    slug: "indian-temple-3d-models", short: "Indian temple 3D models", title: "Free Indian Temple 3D Models",
    meta: "Free Indian temple 3D models in GLB: Thanjavur Big Temple, Konark, Hampi chariot, gopuram and Nandi. Preview in 3D and download with no login.",
    intro: "South Indian temple towers, the sun temple of Konark, the stone chariot of Hampi and the pillars that sing. Turn each one in 3D, then download the GLB.",
    text: ["You get whole temples for a wide shot, and single pieces such as a flag post, a bell or a carved wheel for a close-up.", "The stone uses photo textures, so the models hold up in daylight and in evening light. Try both skies on the model page."],
    ids: ["thanjavur-big-temple", "temple-gopuram", "konark-temple", "sabarimala-temple", "stone-chariot", "musical-pillar-hall", "musical-pillar", "konark-wheel", "stone-horse", "thanjavur-nandi", "temple-flag-post", "temple-bell", "brass-oil-lamp"],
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
    ids: ["electric-train-engine", "red-train-engine", "blue-train-coach", "train-bogie", "train-wheelset", "train-wheel", "pantograph", "pantograph-strip", "overhead-wire-mast", "zigzag-train-wire", "railway-track-ballast", "rail-joint", "rail-clip", "expansion-joint", "crushed-stones"],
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
    ids: ["great-pyramid", "pyramid-sled", "indus-street", "covered-drain", "brick-kiln", "ring-well", "iron-pillar", "konark-wheel", "wootz-sword", "yakhchal", "dragon-seismoscope", "palm-leaf", "chand-baori", "kallanai-dam", "bronze-lady"],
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
    ids: ["village-house", "courtyard-house", "small-house", "toda-hut", "lever-well", "deep-well", "ooruni-pond", "kudhir-grain-bin", "uri-hanging-pot", "pot-in-pot-cooler", "water-pot", "brass-sombu", "washing-stone", "ox-yoke", "palmyra-tree", "coconut-tree"],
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
];
