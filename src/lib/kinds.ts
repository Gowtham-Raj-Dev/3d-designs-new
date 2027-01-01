/** The words of the category pages (/category/<id>/). Every group of js/groups.js needs an entry here. trio: the three on the big tiles of the front page. */
import { coverOf } from "./furniture";

interface Text { cover: string; trio?: string[]; title: string; blurb: string; intro: string; faq: { q: string; a: string }[] }

export const KIND_TEXT: Record<string, Text> = {
  sofas: {
    cover: coverOf("sofas"), title: "Free Sofa 3D Models",
    blurb: "Loveseats, sectionals and chaise lounges",
    intro: "Sofas in real size for interior design, games and product scenes: small loveseats, long three-seaters, L-shaped and U-shaped sectionals and sleepers, in fabric, velvet and leather.",
    faq: [
      { q: "What size are the sofa models?", a: "Real size. Each page gives width, height and depth in centimetres and inches, and one unit in the file is one metre." },
      { q: "Are these models free for commercial work?", a: "Yes, under CC BY 4.0: use them in paid projects and change them, as long as you name the source. Each model page has the credit line ready to copy." },
    ],
  },
  chairs: {
    cover: coverOf("chairs"), title: "Free Chair and Stool 3D Models",
    blurb: "Armchairs, dining chairs, bar stools and ottomans",
    intro: "Everything to sit on: accent chairs, wingbacks, dining chairs, counter and bar stools, office chairs, recliners, benches and ottomans. All are in real size and light enough for a phone.",
    faq: [
      { q: "Can I put many of these chairs in one scene?", a: "Yes. Most have fewer than 10,000 triangles. Use instances of one chair instead of full copies to save memory." },
      { q: "Are these models free for commercial work?", a: "Yes, under CC BY 4.0: use them in paid projects and change them, as long as you name the source. Each model page has the credit line ready to copy." },
    ],
  },
  tables: {
    cover: coverOf("tables"), title: "Free Table and Desk 3D Models",
    blurb: "Coffee tables, dining tables, nightstands and desks",
    intro: "Coffee tables, side tables, dining tables, consoles, nightstands and desks in wood, marble, glass and metal, each with its real height and footprint.",
    faq: [
      { q: "Do the sizes match the chairs on this site?", a: "Yes. All furniture is in real size, so a chair fits under a dining table or a desk without scaling." },
      { q: "Are these models free for commercial work?", a: "Yes, under CC BY 4.0: use them in paid projects and change them, as long as you name the source. Each model page has the credit line ready to copy." },
    ],
  },
  beds: {
    cover: coverOf("beds"), title: "Free Bed and Headboard 3D Models",
    blurb: "Bed frames and headboards from twin to king",
    intro: "Beds with frames and headboards in twin, full, queen and king size, and single headboards to combine with a bed of your own.",
    faq: [
      { q: "Are bedding and pillows included?", a: "Only if you see them in the picture. Throw pillows are in the home decor category." },
      { q: "Are these models free for commercial work?", a: "Yes, under CC BY 4.0: use them in paid projects and change them, as long as you name the source. Each model page has the credit line ready to copy." },
    ],
  },
  storage: {
    cover: coverOf("storage"), title: "Free Cabinet, Shelf and Dresser 3D Models",
    blurb: "Bookcases, dressers, TV stands and carts",
    intro: "Bookcases, wall shelves, dressers, sideboards, TV stands, wardrobes and bar carts to fill the walls of a room.",
    faq: [
      { q: "Do doors and drawers open?", a: "No, these models are still. In Blender you can cut a door free and give it a hinge." },
      { q: "Are these models free for commercial work?", a: "Yes, under CC BY 4.0: use them in paid projects and change them, as long as you name the source. Each model page has the credit line ready to copy." },
    ],
  },
  lighting: {
    cover: coverOf("lighting"), title: "Free Lamp and Light 3D Models",
    blurb: "Table lamps, floor lamps, pendants and wall lights",
    intro: "Table lamps, floor lamps, pendants, chandeliers, flush ceiling lights and wall sconces in brass, glass, ceramic and matte black.",
    faq: [
      { q: "Is a light source included?", a: "No, only the lamp. Add a point light inside the shade; 2700 K gives a warm evening light." },
      { q: "Are these models free for commercial work?", a: "Yes. Most are under CC BY 4.0, where you name the source with the line on the model page. The chandeliers, lanterns and street lamps marked CC0 need no credit." },
    ],
  },
  rugs: {
    cover: coverOf("rugs"), title: "Free Rug and Carpet 3D Models",
    blurb: "Area rugs and runners, plain and patterned",
    intro: "Area rugs and hallway runners in real size: wool, flat weave, geometric, striped, floral and medallion patterns.",
    faq: [
      { q: "Can I use the rug pattern as a texture?", a: "Yes. The pattern is one picture inside the GLB; Blender can save it with Image, Save As." },
      { q: "Are these models free for commercial work?", a: "Yes, under CC BY 4.0: use them in paid projects and change them, as long as you name the source. Each model page has the credit line ready to copy." },
    ],
  },
  decor: {
    cover: coverOf("decor"), title: "Free Home Decor 3D Models",
    blurb: "Mirrors, vases, planters and pillows",
    intro: "The small things that make a room look lived in: mirrors, vases, flower pots, candle holders, clocks and throw pillows.",
    faq: [
      { q: "Are plants or flowers included?", a: "Most vases and pots are empty, so you can fill them with your own plants." },
      { q: "Are these models free for commercial work?", a: "Yes, under CC BY 4.0: use them in paid projects and change them, as long as you name the source. Each model page has the credit line ready to copy." },
    ],
  },
  flags: {
    cover: "flag-of-india", trio: ["flag-of-brazil","flag-of-india","flag-of-japan"], title: "Free 3D Country Flags, Waving",
    blurb: "More than 230 flags on a pole, with movement",
    intro: "The flags of countries and territories on a two metre pole. Each one waves in the wind, with a strong and a soft clip inside the GLB, and its page lists the main colours with their hex codes.",
    faq: [
      { q: "Do the flags really move?", a: "Yes. Each GLB has two clips, wave and breeze. The cloth hangs on bones, so it moves in Blender, Unity, Godot, three.js and PowerPoint." },
      { q: "Can I save a flag as a green screen video?", a: "Yes. Choose the green background on the flag's page and press Wide or Shorts under Save as video." },
      { q: "Are the flags free for commercial use?", a: "Yes, in videos, games, apps and lessons. Some countries have their own rules on how a flag may be shown, so check them before you print one on a product." },
    ],
  },
  tools: {
    cover: "drill", title: "Free Tool 3D Models",
    blurb: "Drills, wrenches, hammers, saws and ladders",
    intro: "Hand tools and workshop machines with real wear: wrenches, pliers, hammers, screwdrivers, saws, drills, a tool chest, torches, microscopes and ladders, all in real size.",
    faq: [
      { q: "Are the tools in real size?", a: "Yes. Each page gives width, height and depth in centimetres, and one unit in the file is one metre." },
      { q: "Are these models free for commercial work?", a: "Yes. They are CC0, which means no rights reserved: use them in paid projects, change them and share them without a credit." },
    ],
  },
  household: {
    cover: "rubber-duck-toy", title: "Free Household 3D Models and Props",
    blurb: "Vases, clocks, balls, frames and kitchen things",
    intro: "The small things that fill a scene: vases, pots, clocks, picture frames, a chess set, balls, a rubber duck, books, boots and a tea set, with scanned or hand-painted surfaces.",
    faq: [
      { q: "What can I use these props for?", a: "Interior pictures, game levels, product scenes and video backgrounds. They are light enough to place many of them in one room." },
      { q: "Are these models free for commercial work?", a: "Yes. They are CC0, which means no rights reserved: use them in paid projects, change them and share them without a credit." },
    ],
  },
  electronics: {
    cover: "boombox", title: "Free Electronics 3D Models",
    blurb: "Retro TVs, cameras, radios, laptops and fans",
    intro: "Old televisions, a boombox, cassette players, film and video cameras, a classic laptop, a cash register, a microwave and kitchen machines, mostly with the charm of the 1970s to the 1990s.",
    faq: [
      { q: "Can I put my own picture on the TV screen?", a: "Yes. Open the GLB in Blender, select the faces of the screen and give them a material with your picture or video." },
      { q: "Are these models free for commercial work?", a: "Yes. They are CC0, which means no rights reserved: use them in paid projects, change them and share them without a credit." },
    ],
  },
  food: {
    cover: "croissant", title: "Free Food 3D Models",
    blurb: "Realistic fruit, vegetables, cakes and bread",
    intro: "Realistic food with scanned surfaces: apple, lemon, kiwi, pomegranate, avocado, ginger, onion, bananas, a croissant and cakes. Made for close views, still life scenes and lessons.",
    faq: [
      { q: "Are there cartoon versions too?", a: "Yes. The 3D food icons are simple and colourful, and the cartoon fruits have faces and animations." },
      { q: "Are these models free for commercial work?", a: "Yes. They are CC0, which means no rights reserved: use them in paid projects, change them and share them without a credit." },
    ],
  },
  plants: {
    cover: "potted-plant-2", title: "Free Plant 3D Models",
    blurb: "Potted plants, trees, shrubs and stumps",
    intro: "House plants in pots, quiver trees, ferns, shrubs, dead trunks, roots and tree stumps for gardens, forests and rooms.",
    faq: [
      { q: "Do the leaves have empty space around them?", a: "Yes. The leaves are flat shapes with see-through edges. If you see solid squares in your program, switch the material to alpha clip." },
      { q: "Are these models free for commercial work?", a: "Yes. They are CC0, which means no rights reserved: use them in paid projects, change them and share them without a credit." },
    ],
  },
  containers: {
    cover: "treasure-chest", title: "Free Barrel, Box and Bottle 3D Models",
    blurb: "Barrels, crates, jerrycans and a treasure chest",
    intro: "Things that hold other things: oil barrels, wooden barrels, crates, cardboard boxes, jerrycans, buckets, baskets, bottles and a treasure chest. The classic props for any game level.",
    faq: [
      { q: "Can I use them in a game?", a: "Yes. They are single GLB files with their textures inside. For a level with hundreds of crates, use instancing in your engine." },
      { q: "Are these models free for commercial work?", a: "Yes. They are CC0, which means no rights reserved: use them in paid projects, change them and share them without a credit." },
    ],
  },
  street: {
    cover: "wet-floor-sign", title: "Free Street and Building Part 3D Models",
    blurb: "Hydrants, barriers, gates, pipes and shutters",
    intro: "Street and building parts: fire hydrants, road barriers, manhole covers, gates, castle doors, roller shutters, tyres, gas bottles, pipes and modular wall sets.",
    faq: [
      { q: "What is a modular set?", a: "One file with many parts that fit together, such as pipes and bends. Separate them in Blender and build your own shape." },
      { q: "Are these models free for commercial work?", a: "Yes. They are CC0, which means no rights reserved: use them in paid projects, change them and share them without a credit." },
    ],
  },
  statues: {
    cover: "marble-bust", title: "Free Statue and Sculpture 3D Models",
    blurb: "A marble bust, a lion head, horses and a gnome",
    intro: "Statues for gardens, museums and desks: a marble bust, a gothic figure, bronze sea animals, lion, bull and horse heads, a stone cat and a garden gnome.",
    faq: [
      { q: "Can I 3D print a statue?", a: "You can try. The surfaces were made for screens, so load the GLB in Blender, close the holes and export it as STL first." },
      { q: "Are these models free for commercial work?", a: "Yes. They are CC0, which means no rights reserved: use them in paid projects, change them and share them without a credit." },
    ],
  },
  rocks: {
    cover: "boulder", title: "Free Rock and Cliff 3D Models",
    blurb: "Boulders, cliffs, coast stones and moon rocks",
    intro: "Scanned stones in real size: desert boulders, cliffs, coast rocks, mossy sets, rock faces and seven moon rocks. Turn and overlap a few of them to build a whole mountain.",
    faq: [
      { q: "How do I make a cliff from these rocks?", a: "Place three or four large pieces, turn each one differently and let them cut into each other. Hide the seams with small stones and plants." },
      { q: "Are these models free for commercial work?", a: "Yes. They are CC0, which means no rights reserved: use them in paid projects, change them and share them without a credit." },
    ],
  },
  weapons: {
    cover: "kite-shield", title: "Free Medieval Weapon and Shield 3D Models",
    blurb: "Swords, shields, axes, a mace and a cannon",
    intro: "Old weapons for fantasy games, history lessons and film scenes: an estoc, katanas, a sabre, a dagger, a mace, a war hammer, axes, a kite shield and a ship's cannon.",
    faq: [
      { q: "Do they fit the characters on this site?", a: "The characters are cartoons with their tools already in hand. These weapons look realistic, so they fit realistic scenes better." },
      { q: "Are these models free for commercial work?", a: "Yes. They are CC0, which means no rights reserved: use them in paid projects, change them and share them without a credit." },
    ],
  },
  "icon-faces": {
    cover: "face-with-tears-of-joy-3d-icon", trio: ["star-struck-3d-icon","face-with-tears-of-joy-3d-icon","red-heart-3d-icon"], title: "Free 3D Emoji Faces and Hearts",
    blurb: "Smileys, hearts, cats, a ghost and a robot",
    intro: "More than 150 emoji as real 3D models: laughing, crying, thinking and angry faces, hearts in every colour, cat faces, a ghost, an alien and a skull. Good for thumbnails, reactions and chat apps.",
    faq: [
      { q: "Can I get the icon as a picture?", a: "Yes. Turn it to the angle you like and press Picture (PNG). The background is empty, so it fits on any colour." },
      { q: "Can I use the icons in a commercial app or website?", a: "Yes. They are under the MIT licence, which allows paid apps, websites, videos and products." },
    ],
  },
  "icon-animals": {
    cover: "panda-3d-icon", title: "Free 3D Animal and Plant Icons",
    blurb: "Pets, wild animals, birds, insects and flowers",
    intro: "About 150 animals and plants in simple, rounded 3D: dogs, cats, lions, pandas, birds, sea animals, insects, trees, leaves and flowers in one clear style.",
    faq: [
      { q: "Are there animals that walk?", a: "Yes, in the category Animals. The icons here stand still and are made for apps, slides and lessons." },
      { q: "Can I use the icons in a commercial app or website?", a: "Yes. They are under the MIT licence, which allows paid apps, websites, videos and products." },
    ],
  },
  "icon-food": {
    cover: "pizza-3d-icon", title: "Free 3D Food Icons",
    blurb: "Pizza, burgers, fruit, sweets and drinks",
    intro: "Food and drinks as bright 3D icons: pizza, hamburger, sushi, fruit, vegetables, cakes, ice cream, coffee and cutlery. Made for menus, recipe pages, delivery apps and video thumbnails.",
    faq: [
      { q: "Can I get the icon as a picture?", a: "Yes. Turn it to the angle you like and press Picture (PNG). The background is empty, so it fits on any colour." },
      { q: "Can I use the icons in a commercial app or website?", a: "Yes. They are under the MIT licence, which allows paid apps, websites, videos and products." },
    ],
  },
  "icon-objects": {
    cover: "laptop-3d-icon", trio: ["camera-3d-icon","laptop-3d-icon","light-bulb-3d-icon"], title: "Free 3D Object Icons",
    blurb: "Phones, books, keys, money, clothes and tools",
    intro: "More than 230 everyday things as 3D icons: laptop, phone, camera, calendar, books, keys, locks, money, charts, clothes, music and tools. One style for a whole app or presentation.",
    faq: [
      { q: "Which file is right for my app?", a: "For a picture on a screen, save a PNG with no background. For something that turns or moves, take the GLB and load it with three.js or model-viewer." },
      { q: "Can I get the icon as a picture?", a: "Yes. Turn it to the angle you like and press Picture (PNG). The background is empty, so it fits on any colour." },
      { q: "Can I use the icons in a commercial app or website?", a: "Yes. They are under the MIT licence, which allows paid apps, websites, videos and products." },
    ],
  },
  "icon-play": {
    cover: "trophy-3d-icon", title: "Free 3D Sport and Party Icons",
    blurb: "Balls, medals, a trophy, games and gifts",
    intro: "Footballs, cricket, tennis and basketball, medals and a trophy, game controllers, dice, balloons, gifts and a Christmas tree as rounded 3D icons.",
    faq: [
      { q: "Can I get the icon as a picture?", a: "Yes. Turn it to the angle you like and press Picture (PNG). The background is empty, so it fits on any colour." },
      { q: "Can I use the icons in a commercial app or website?", a: "Yes. They are under the MIT licence, which allows paid apps, websites, videos and products." },
    ],
  },
  "icon-travel": {
    cover: "airplane-3d-icon", title: "Free 3D Travel, Vehicle and Weather Icons",
    blurb: "Cars, planes, buildings, clouds and planets",
    intro: "Cars, buses, trains, ships and planes, an auto rickshaw, houses, temples, castles and hotels, sun, rain, snow and the planets, all as 3D icons in one style.",
    faq: [
      { q: "Are there weather icons?", a: "Yes: sun, clouds, rain, snow, lightning, a tornado, a rainbow, a snowflake and a thermometer." },
      { q: "Can I use the icons in a commercial app or website?", a: "Yes. They are under the MIT licence, which allows paid apps, websites, videos and products." },
    ],
  },
  "icon-symbols": {
    cover: "thumbs-up-3d-icon", title: "Free 3D Sign, Arrow and Hand Icons",
    blurb: "Thumbs up, check marks, arrows and warnings",
    intro: "Hands, check marks, crosses, arrows, warning signs, numbers on keys, play and pause buttons and symbols of faith, as clean 3D icons for interfaces and slides.",
    faq: [
      { q: "Can I get the icon as a picture?", a: "Yes. Turn it to the angle you like and press Picture (PNG). The background is empty, so it fits on any colour." },
      { q: "Can I use the icons in a commercial app or website?", a: "Yes. They are under the MIT licence, which allows paid apps, websites, videos and products." },
    ],
  },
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
