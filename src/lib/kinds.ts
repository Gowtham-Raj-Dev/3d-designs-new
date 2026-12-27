/** The words of the category pages (/category/<id>/). Every group of js/models.js needs an entry here. */
interface Text { cover: string; title: string; blurb: string; intro: string; faq: { q: string; a: string }[] }

export const KIND_TEXT: Record<string, Text> = {
  animals: {
    cover: "dog-husky", title: "Free Animated Animal 3D Models",
    blurb: "Dogs, a penguin, a raccoon and more, all walking",
    intro: "Animals that already know how to move. The dogs walk, run and give a paw, the penguin waves and dances, and each one downloads as a single GLB with those animations inside.",
    faq: [
      { q: "Do the animal models come with animations?", a: "Yes. Every action you can play on a model's page, such as walk, run or idle, is stored in the GLB as an animation clip of its own." },
      { q: "Does the download include the fur?", a: "No. The fine fur is drawn live in the browser and a GLB can't hold it, so the download has smooth skin in the same colours. The Fur switch on the model page shows you exactly how the download looks." },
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
    cover: "electric-train-engine", title: "Free Train, Boat and Plane 3D Models",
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
