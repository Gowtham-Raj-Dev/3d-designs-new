/** The words of the category pages (/category/<id>/). Every group of js/groups.js needs an entry here. trio: the three on the big tiles of the front page. */
interface Text { cover: string; trio?: string[]; title: string; blurb: string; intro: string; faq: { q: string; a: string }[] }

export const KIND_TEXT: Record<string, Text> = {
  animals: {
    cover: "lion", trio: ["cartoon-elephant", "lion", "fox"], title: "Free Animated Animal 3D Models",
    blurb: "Pets, farm and wild animals, all walking",
    intro: "Animals that already know how to move: furry dogs that give a paw, and round cartoon lions, foxes, elephants, cows and sheep that walk, rest and attack. Each one downloads as a single GLB with those animations inside.",
    faq: [
      { q: "Do the animal models come with animations?", a: "Yes. Every action you can play on a model's page, such as walk, run or idle, is stored in the GLB as an animation clip of its own." },
      { q: "Does the download include the fur?", a: "Not for the few models with real-looking fur, such as the husky. That fur is drawn live in the browser and a GLB can't hold it, so the download has smooth skin in the same colours. The Fur switch on the model page shows you exactly how the download looks." },
    ],
  },
  people: {
    cover: "firefighter", trio: ["head-chef", "firefighter", "airline-captain"], title: "Free 3D People and Job Characters",
    blurb: "Doctors, chefs, teachers, builders and more",
    intro: "Low poly people for more than a hundred jobs and roles: hospital, school, office, kitchen, airport, farm, fire station and building site. Every one can walk, run, stand and do a special move with the tool in hand.",
    faq: [
      { q: "Which animations do the people have?", a: "At least seven: walk, run, idle, a special move, attack, get hit and fall over. The first office team has up to 28, including talk, wave, sit and point." },
      { q: "Can I use them in a mobile game?", a: "Yes. Most have about 2,000 to 4,000 triangles, one small texture and one skeleton, so a phone can show many at once." },
    ],
  },
  party: {
    cover: "2027-rainbow-balloons", trio: ["firework-rocket", "2027-flying-balloons", "2027-surprise-gift"], title: "Free New Year 2027 and Firework 3D Models",
    blurb: "2027 balloons, crackers that burst, a cake and more",
    intro: "Everything for the last night of the year: 2027 in gold, silver and rainbow balloons, rockets and flower pots that really throw sparks, a cake with candles, a countdown clock and a box that opens. Press a button and watch it go off.",
    faq: [
      { q: "Do the crackers and fireworks really burst?", a: "Yes. Each spark is a small glowing shape that moves, so the burst you see on the page is also inside the GLB and plays in Blender, PowerPoint or a game engine." },
      { q: "Can I use the 2027 models in a New Year greeting or video?", a: "Yes, for free, also in videos that earn money. Save a PNG with no background for a card or a thumbnail, or take the GLB for a full animation." },
      { q: "Which Deepavali crackers are there?", a: "A rocket, a flower pot, a ground chakra, a sparkler, a red cracker string, a sky shot box and a round thread-wrapped cracker." },
    ],
  },
  numbers: {
    cover: "number-1-balloon", trio: ["number-1-character", "number-2-character", "number-3-character"], title: "Free 3D Number Models, 0 to 9",
    blurb: "Each number on its own, as a friend or a balloon",
    intro: "Every number from 0 to 9 is a model of its own, in two styles: a cheerful character with a face, arms and legs, and a shiny foil balloon. Put them side by side to make any age, year or score.",
    faq: [
      { q: "Can I download just one number?", a: "Yes. Each number has its own page and its own GLB. There is also one file with all ten digits." },
      { q: "How do I make a number such as 25 or 2028?", a: "Download the digits you need and place them next to each other. All digits of one style have the same height, so they line up." },
      { q: "Are they good for teaching children to count?", a: "Yes. The number characters walk, wave, dance and jump, and they play in the browser on a phone or a smart board." },
    ],
  },
  birds: {
    cover: "peacock", trio: ["flamingo", "peacock", "cartoon-penguin"], title: "Free Bird 3D Models with Animations",
    blurb: "Peacock, owl, penguin, flamingo and more",
    intro: "Round little birds from the farm, the forest and the coast. They walk, stand, attack and tumble over, and each has the colours and the beak you would know it by.",
    faq: [
      { q: "Do the bird models have animations?", a: "Yes. Each bird has walk, idle, attack and fall over as separate clips inside the GLB." },
    ],
  },
  sea: {
    cover: "blue-whale", title: "Free Fish and Sea Animal 3D Models",
    blurb: "Whales, sharks, reef fish and a jellyfish",
    intro: "Whales, sharks, reef fish, a jellyfish and some odd ones from the deep, all in the same friendly cartoon shape and all with movement inside.",
    faq: [
      { q: "Do the fish swim?", a: "Each has a moving clip that loops in place. In your game or scene, move the model forward while the clip plays and it swims through the water." },
    ],
  },
  insects: {
    cover: "asian-lady-beetle", title: "Free Insect 3D Models with Animations",
    blurb: "Beetles, bees, ants, moths and a mantis",
    intro: "More than sixty insects and other small crawlers, from a ladybird to a Hercules beetle. Most of them know about twenty moves, such as walk, fly, dig, eat, groom, sleep and flip over.",
    faq: [
      { q: "How many animations does an insect have?", a: "Most have 19 to 28 clips. The model page lists them all as buttons, so you can play each one before the download." },
      { q: "Are they right for a biology lesson?", a: "They are cartoons with the right colours, horns and number of legs in most cases, good for telling species apart. For exact anatomy, use a scientific model." },
    ],
  },
  dinosaurs: {
    cover: "t-rex", title: "Free Dinosaur 3D Models with Animations",
    blurb: "T. rex, Triceratops, Spinosaurus and more",
    intro: "Ten low poly dinosaurs and their neighbours in the air and the sea. Each walks, stands, attacks and falls over, ready for a children's game, a lesson or a video.",
    faq: [
      { q: "Is there a free animated T. rex?", a: "Yes. The T. rex GLB has walk, idle, attack and fall over clips, and you can use it for free, also in paid projects." },
      { q: "Are Pterodactylus and Plesiosaurus dinosaurs?", a: "No. They were reptiles that lived in the age of the dinosaurs. They are here because people look for them together." },
    ],
  },
  fantasy: {
    cover: "king", title: "Free Fantasy and Medieval 3D Characters",
    blurb: "Knights, Vikings, a king and a ninja",
    intro: "A royal court, a band of Vikings, martial arts fighters and the traders every quest needs. All are rigged, with walk, run, attack and a special move of their own.",
    faq: [
      { q: "Can I build an RPG with these?", a: "Yes. The knights, Vikings, orcs and villagers share one style and one size, so heroes, enemies and shopkeepers look right together." },
    ],
  },
  monsters: {
    cover: "night-witch", title: "Free Monster and Orc 3D Models",
    blurb: "Orcs, a mummy, a ghost and a vampire",
    intro: "Two orc armies, a Halloween party of a witch, a ghost, a mummy and a vampire, and a set of small one-eyed monsters for the first level of a game.",
    faq: [
      { q: "Are there Halloween characters?", a: "Yes: a witch, a pumpkin scarecrow, a sheet ghost, a mummy, a vampire, a werewolf, a stitched giant and a butcher." },
    ],
  },
  army: {
    cover: "patrol-constable", title: "Free Police and Army 3D Characters",
    blurb: "Officers, soldiers, a medic and a detective",
    intro: "Police officers, detectives, soldiers and the people they chase, in a toy-like low poly style. They walk, run, use their tools and fall over.",
    faq: [
      { q: "Do the characters hold their equipment?", a: "Yes. The tool or weapon is part of the model and moves with the hand in every animation." },
    ],
  },
  robots: {
    cover: "robo-cat-helper", title: "Free Robot 3D Models with Animations",
    blurb: "A robot cat, a tin toy, a mech and a truck",
    intro: "Eight robots with walk, run, attack and a special move: a helpful robot cat, a tin toy, a horned mech, a welder and a truck that stands on two feet.",
    faq: [
      { q: "Are the robots rigged?", a: "Yes. Each one has a skeleton, so you can also add your own animations in Blender." },
    ],
  },
  characters: {
    cover: "sheru-bhai", title: "Free 3D Characters with Animations",
    blurb: "Cartoon people and the stars of 2026",
    intro: "Cartoon characters and people with their own moves, from Sheru Bhai in a white coat to workers and villagers. Use them in short videos, games and presentations.",
    faq: [
      { q: "Can I use these characters in a YouTube video?", a: "Yes. You can use the models in videos, including ones that earn money. Credit is welcome but not needed." },
      { q: "Can I change a character's colours?", a: "Yes. Open the GLB in Blender, pick the material and change its base colour, then export it again." },
    ],
  },
  fruits: {
    cover: "tomato", title: "Free Cartoon Fruit 3D Characters",
    blurb: "Talking fruits with faces, arms and legs",
    intro: "Fruits with faces, arms and legs, in the style of the talking fruit dramas that filled feeds in 2026. They come with their moves, ready for a funny short video or a children's lesson.",
    faq: [
      { q: "Are the fruit characters animated?", a: "Yes. Each fruit has a few actions of its own. Play them on the model's page before you download; the same clips are inside the GLB." },
    ],
  },
  transport: {
    cover: "electric-train-engine", trio: ["passenger-aeroplane", "electric-train-engine", "kattumaram"], title: "Free Train, Boat and Plane 3D Models",
    blurb: "Trains, boats, planes and the parts inside",
    intro: "Train engines and coaches, boats, a passenger plane, and the parts most libraries leave out: bogies, pantographs, rail joints and overhead wires. They were built to explain how things work, so the moving parts really move.",
    faq: [
      { q: "Do the trains move?", a: "Yes. The engines, wheels, bogies and pantographs have working actions that you can play in the browser and that come with the GLB." },
      { q: "Are the models true to scale?", a: "They are built in metres at a believable real-world size, but they are teaching models, not engineering drawings." },
    ],
  },
  home: {
    cover: "pressure-cooker", title: "Free Household Object 3D Models",
    blurb: "Fans, lamps, cookers and everyday things",
    intro: "Everyday things from Indian homes: a pressure cooker, a ceiling fan, a tube light, brass lamps and pots. Most of them switch on, open or turn.",
    faq: [
      { q: "Which household models can be opened?", a: "The pressure cooker, the fan motor and the clay water pot also have versions that are cut open, so you can show what is inside. You'll find those under Science." },
    ],
  },
  buildings: {
    cover: "thanjavur-big-temple", title: "Free Building and Temple 3D Models",
    blurb: "Temples, towers, houses and pyramids",
    intro: "Thanjavur Big Temple, the Qutb Minar, a stepwell, a Toda hut, the Great Pyramid and village houses. Several open up, so you can lift a roof and look inside.",
    faq: [
      { q: "Can I use the temple models in a school project?", a: "Yes. Download the GLB and place it on a PowerPoint slide with Insert, 3D Models, or save a PNG picture with no background from the model's page." },
      { q: "Are they exact copies of the real buildings?", a: "No. They follow the shape and proportions of the real places, simplified so that they load fast." },
    ],
  },
  history: {
    cover: "konark-wheel", title: "Free Ancient History 3D Models",
    blurb: "Ancient tools, statues and inventions",
    intro: "How people made and moved things long ago: the sled that hauled pyramid stones, wootz steel, palm leaf books, bronze casting and singing stone pillars. Made for lessons and history videos.",
    faq: [
      { q: "Where do the history models come from?", a: "They were made for short videos that explain ancient ideas, many of them from Tamil Nadu and the rest of India. The model page names the video a model was made for." },
      { q: "Can teachers use them in class?", a: "Yes, for free. The models run in the browser on a phone, a laptop or a smart board, and nobody has to sign up." },
    ],
  },
  nature: {
    cover: "coconut-tree", title: "Free Tree and Nature 3D Models",
    blurb: "Swaying trees, clouds, stones and fire",
    intro: "Coconut, mango and palmyra trees that sway in the wind, clouds, stones, a campfire and an elephant at work. Small files that fit into a game or a scene.",
    faq: [
      { q: "Do the trees move in the wind?", a: "Yes. Every tree has a gentle sway that loops, and most also have a strong wind as a second clip." },
    ],
  },
  science: {
    cover: "human-eye", title: "Free Science 3D Models for School",
    blurb: "Cutaways, molecules and working machines",
    intro: "Models that show how something works: a human eye, a water molecule, a prism splitting light, a fan motor cut open and a complete lift with its safety brake. Turn them round and play them step by step.",
    faq: [
      { q: "Can I put a science model in PowerPoint?", a: "Yes. Download the GLB, then choose Insert, 3D Models, This Device in PowerPoint for Microsoft 365. You can turn the model on the slide." },
      { q: "Do I need an app to show them in class?", a: "No. The models play right in the browser. Drag to turn, scroll or pinch to zoom, and use the buttons to play each action." },
    ],
  },
};
