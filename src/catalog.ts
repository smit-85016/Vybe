export const topics = [
  "Photography",
  "Design",
  "Technology",
  "Music",
  "Travel",
  "Architecture",
  "Science",
  "Sports",
];
export const pictures: Record<string, string> = {
  Photography: "1-0",
  Design: "2-1",
  Technology: "1-1",
  Music: "3-1",
  Travel: "3-0",
  Architecture: "1-3",
  Science: "2-3",
  Sports: "4-2",
};
export const artists = [
  "Aarav Mehta",
  "Mira Kapoor",
  "Luca Reyes",
  "Yuna Lee",
  "Malik Jordan",
  "Nisha Shah",
  "Kabir Rao",
  "Zoe Ellis",
  "Felix Park",
  "Kenji Mori",
  "Leah Patel",
  "Imani Brooks",
  "Dev Patel",
  "Anna Wu",
  "Leo Silva",
  "Avni Joshi",
];
export const formats = [
  "Photo",
  "Article",
  "Video",
  "Discussion",
  "News",
  "Text",
] as const;
export type Format = (typeof formats)[number];
export type Item = {
  id: string;
  author: string;
  avatar?: number;
  title: string;
  topic: string;
  format: Format;
  content: string;
  cover?: string;
  media?: string;
  alt?: string;
  created?: number;
  duration?: string;
  ratio?: number;
  likes?: number;
  tags?: string[];
  source?: string;
  related?: string[];
  mine?: boolean;
  creatorId?: string;
};
export type Reply = {
  id: string;
  post: string;
  author: string;
  avatar?: number;
  content: string;
  created?: number;
  mine?: boolean;
  creatorId?: string;
};
export type Signal = { id: string; t: number; interest: number };
export type State = {
  interests: string[];
  follow: string[];
  muted: string[];
  blocked: string[];
  less: string[];
  hidden: string[];
  saved: string[];
  liked: string[];
  history: Signal[];
  joined: string[];
  variety: number;
  paused: boolean;
  tuned: boolean;
  read: string[];
  name: string;
  bio: string;
  avatar: number;
};
export const defaults: State = {
  interests: [],
  follow: [],
  muted: [],
  blocked: [],
  less: [],
  hidden: [],
  saved: [],
  liked: [],
  history: [],
  joined: [],
  variety: 20,
  paused: false,
  tuned: false,
  read: [],
  name: "Demo Guest",
  bio: "",
  avatar: -1,
};
export const pic = (code: string) => "./media/q" + code + ".webp";
export const ownerOf = (a: Item | Reply) => a.creatorId || a.author;
const make = (
  id: string,
  i: number,
  topic: string,
  format: Format,
  title: string,
  cover: string,
  ratio: number,
  likes: number,
  tags: string,
  content: string,
  alt: string,
  more: Partial<Item> = {},
): Item => ({
  id,
  avatar: i,
  author: artists[i] || "NASA",
  topic,
  format,
  title,
  cover: cover ? pic(cover) : undefined,
  ratio,
  likes,
  tags: tags.split(" "),
  content,
  alt,
  ...more,
});
export const library: Item[] = [
  make(
    "alpine",
    0,
    "Photography",
    "Photo",
    "Above the clouds in the Dolomites",
    "1-0",
    0.88,
    2400,
    "travel mountain sunrise landscape Italy light",
    "A rust-orange jacket, a thin strip of rock, and a valley full of cloud. The hiker is the smallest part of the frame, but take them out and the mountains lose their scale.\n\nTry it on your next walk. Frame the landscape first. Then wait for a person to step into a patch of clear sky or mist so their outline reads from a distance.",
    "A hiker in orange looking over misty mountain ridges at sunrise",
    { related: ["scale", "bridge", "dawn"] },
  ),
  make(
    "transparent",
    1,
    "Design",
    "Article",
    "Why transparent tech is making a comeback",
    "1-1",
    1.34,
    1800,
    "technology headphones design product audio music materials",
    "A pair of clear headphones lets you see the hinge before you hear a note. Suddenly the screw, the cable and the spring have to look as intentional as the outside of the case.\n\n##The inside becomes the surface\nA designer working with a solid shell can hide a messy cable run. Clear plastic turns that cable into a line your eye follows. An unexpected bend can make a carefully built product feel unfinished. The best examples make even the empty space around a component feel deliberate.\n\n##Colour does the editing\nTinting the shell orange unifies parts made from different materials. Their shapes remain visible, but the tint cuts down the visual noise. It also changes the apparent depth of the case as the light passes through two layers at its edges.\n\n##Try it on your desk\nPick a product you own and trace where the power enters, where you touch it and how its parts move. If it had a clear shell, which three details would you want to show? Sketch those first. That is the start of a surprisingly practical design brief.",
    "Translucent tangerine over-ear headphones on an orange studio backdrop",
    { related: ["silicon", "materials", "after"] },
  ),
  make(
    "after",
    11,
    "Music",
    "Video",
    "After hours, a deep house session",
    "1-2",
    0.98,
    3200,
    "audio headphones electronic night rhythm beat synth music",
    "An original 120 BPM instrumental. Listen for the four-note pattern in the first two bars, then follow the bass underneath it. The light trace follows the sound in real time.\n\nHeadphones recommended.",
    "DJ in deep blue stage light",
    {
      media: "./media/after.mp4",
      duration: "0:24",
      related: ["vinyl", "orbit", "listening"],
    },
  ),
  make(
    "curves",
    7,
    "Architecture",
    "Photo",
    "Where light meets concrete",
    "1-3",
    1.15,
    978,
    "design architecture minimalism building geometry shadows photography light",
    "The edge of a curved wall draws the first line. The shadow draws a second one that changes all afternoon. Keeping the horizon outside the frame makes the building feel almost weightless.",
    "Curved pale stone building and a powder-blue sky",
    { related: ["stepwell", "scale", "materials"] },
  ),
  make(
    "coast",
    2,
    "Travel",
    "Photo",
    "Taking the slow road along the coast",
    "2-0",
    0.93,
    1640,
    "cars photography automotive coast travel design analog",
    "A deep green coupe at the last lookout before the road drops down to the sea. A few quiet minutes at a stop can tell you more about a drive than a hundred pictures through a windscreen.",
    "Vintage green sports car by a winding coastal highway",
    { related: ["dawn", "camera", "surf"] },
  ),
  make(
    "metal",
    3,
    "Design",
    "Article",
    "Making liquid chrome feel real",
    "2-1",
    1.24,
    1260,
    "digital art 3D reflections product design metal technology",
    "A chrome object is almost a picture of the room around it. Before changing the material, change what the object can see.\n\n##Start with one reflection\nSet up one large white panel to the side of a dark scene. Rotate it until a single streak describes the longest curve. A thin dark strip across the panel can add more shape than a second lamp.\n\n##Add the floor\nA coloured surface below the object will appear in the lower curves. Use a small gap and a soft contact shadow to make the sculpture feel suspended.\n\n##Check the silhouette\nShrink the render to the size of a phone thumbnail. If the spikes merge, move the camera a few degrees before changing the shape.",
    "A polished silver spiked sculpture on a vivid chartreuse field",
    { related: ["transparent", "orbit", "materials"] },
  ),
  make(
    "lanterns",
    9,
    "Photography",
    "Photo",
    "Tokyo in the rain",
    "2-2",
    0.79,
    3100,
    "night lights urban street rain japan travel photography",
    "A red lantern does double duty on a rainy street. Its reflection makes a second line of light that draws your eye to the umbrella. Expose for the bright signs and let the far end of the alley disappear.",
    "Red paper lanterns reflecting on a Tokyo street at night",
    { related: ["bridge", "reflections", "camera"] },
  ),
  make(
    "earth",
    5,
    "Science",
    "Photo",
    "The thin blue edge of home",
    "2-3",
    1.32,
    951,
    "earth science orbit astronomy atmosphere space photography",
    "Viewed edge-on, a sliver of atmosphere separates the textures of cloud and ocean from space. Notice how the cool blue boundary gives way to a band of orange along the sunrise. This is a concept illustration.",
    "Illustration of blue atmosphere over Earth at sunrise",
    { related: ["moon", "roman", "space"] },
  ),
  make(
    "vinyl",
    4,
    "Music",
    "Article",
    "The ritual of listening to a full record",
    "3-1",
    1.05,
    741,
    "vinyl listening analog records album sound turntable music",
    "Pick an album you usually hear as singles. Put the phone out of reach for one side and listen for the gap between songs.\n\n##Listen for the handoff\nSometimes a track ends with the same sound that begins the next. Sometimes the artist gives you two seconds of silence. Either decision changes how the next beat lands.\n\n##A second pass\nReplay only the transition that surprised you. Try reversing the order. The parts are identical, but a gentle song that felt like a release may suddenly feel like an introduction.\n\nThis works with a digital album too. The useful part of the ritual is choosing when to stop choosing.",
    "A vinyl record on a turntable in afternoon light",
    { related: ["after", "listening", "orbit"] },
  ),
  make(
    "surf",
    14,
    "Sports",
    "Photo",
    "One last set before sundown",
    "3-0",
    0.94,
    2150,
    "sea surfing beach waves travel sports water photography",
    "The surfer waits just outside the foam. The lip of the wave catches the light a moment before it breaks. Look at how the diagonal shoreline and the curling crest enclose the figure.",
    "A surfer with a yellow board facing a curling teal wave",
    { related: ["scale", "skate", "dawn"] },
  ),
  make(
    "stepwell",
    15,
    "Travel",
    "Article",
    "A quiet walk through Ahmedabad’s stepwells",
    "3-2",
    1.04,
    1140,
    "architecture Ahmedabad geometry travel India photography stone light history",
    "Starting at street level, look for the way the stairs move from broad daylight into shade. The air, sound and colour all change before you reach the floor.\n\n##Look up before you look down\nAt Adalaj, pause at a landing and look back toward the sky. The openings stack into a frame. Take one image with the bright entrance in view and a second from deeper inside.\n\n##Find the smaller pattern\nPick a single carved panel. Then step back until it becomes one part of a repeated row. Place the two photographs together to tell the story of the scale.\n\nTreat this as a slow looking exercise. Follow posted access and photography rules, and leave space for others on the stairs.",
    "Illustrative view of a carved stone stepwell",
    { related: ["bridge", "curves", "reflections"] },
  ),
  make(
    "silicon",
    6,
    "Technology",
    "Article",
    "What happens when your phone takes a photo?",
    "3-3",
    1.31,
    1876,
    "technology photo camera hardware smartphone AI sensor processing",
    "The shutter button can be the middle of the process. In many camera apps, the sensor is already supplying a rolling sequence of preview frames.\n\n##Picking the ingredients\nA phone may combine a short exposure that protects the sky with a longer one that reveals shadow detail. Before the images can be combined, the software has to align them. Look at a moving leaf in a night photo and you may see where this gets difficult.\n\n##Choosing a look\nLocal contrast, colour and sharpening influence which details stand out. A bright screen preview may hide a dark corner that still has useful texture.\n\n##A simple comparison\nTry a still scene in regular and night mode. Zoom in on small lettering, shadows and moving objects. Which version looks most like what you remember?",
    "A chip on a blue circuit board",
    { related: ["bridge", "camera", "materials"] },
  ),
  make(
    "bridge",
    0,
    "Photography",
    "Video",
    "Better night shots at the Riverfront",
    "4-1",
    1.18,
    861,
    "lights Ahmedabad phone river bridge exposure travel night photography",
    "A 20-second field guide to photographing reflections at the Sabarmati Riverfront. Turn off the flash, expose for the bridge, brace your phone, then give the reflected lights room in the frame.",
    "Colourful bridge lights reflected on the Sabarmati at dusk",
    {
      media: "./media/bridge.mp4",
      duration: "0:20",
      related: ["camera", "reflections", "stepwell"],
    },
  ),
  make(
    "skate",
    8,
    "Sports",
    "Photo",
    "A split second above the palm trees",
    "4-2",
    0.9,
    704,
    "street sports skateboarding urban action photography",
    "A low camera position separates the board from the skyline. Keep the horizon low and leave enough room in front of the rider to suggest the next second.",
    "Skater in a red jacket mid-air against the sky",
    { related: ["surf", "scale", "camera"] },
  ),
  make(
    "orbit",
    3,
    "Music",
    "Video",
    "What does a synth sound like in motion?",
    "2-1",
    1.23,
    608,
    "design electronic audio music rhythm digital art coding waveform",
    "Two audio channels draw one moving shape. A note on the left moves the trace one way while the right channel pulls it in another direction. Notice what happens when the percussion comes in.",
    "Green stereo audio trace on a black background",
    {
      cover: "./media/orbit.webp",
      media: "./media/orbit.mp4",
      duration: "0:24",
      related: ["metal", "after", "listening"],
    },
  ),
  make(
    "camera",
    12,
    "Photography",
    "Article",
    "A pocket guide to shooting after dark",
    "4-3",
    1.06,
    506,
    "night lights Ahmedabad photography exposure phone camera water Riverfront",
    "A phone, a stable surface and a little patience are enough to start. At the river, begin with one bright reflection and build the frame around it.\n\n##Keep the colour in the lights\nTap on the illuminated part of the bridge. Drag the exposure down a little until the brightest lines show their colour. Where the camera offers it, lock exposure and focus.\n\n##Let the water move\nBrace your phone against something stable, clear of the water. Start a two-second timer so that pressing the shutter does not shake the frame. Compare a regular shot with night mode. Longer exposures can turn ripples into ribbons, but passing boats may blur.\n\n##Change your position\nIf a white glare covers the reflection, move a few steps sideways and try a slightly higher angle. Shield the lens from any nearby lamp with your free hand without covering the lens.",
    "Hands adjusting a vintage film camera",
    { related: ["bridge", "reflections", "silicon"] },
  ),
  make(
    "moon",
    -1,
    "Science",
    "News",
    "Artemis II shares a rare view of an eclipse",
    "4-0",
    1.24,
    602,
    "science moon orbit space eclipse astronomy photography",
    "NASA released photographs taken during the Artemis II crew’s April 6 lunar flyby. From the spacecraft, the Moon blocked the Sun long enough for the astronauts to observe its outer atmosphere. They also documented terrain on the far side of the Moon.\n\nThe image here is an illustration. Open NASA’s release for the original crew photographs.",
    "Illustration of a spacecraft beside a crescent Moon",
    {
      created: Date.UTC(2026, 3, 7),
      source:
        "https://www.nasa.gov/news-release/nasas-artemis-ii-crew-beams-official-moon-flyby-photos-to-earth/",
      related: ["earth", "roman", "space"],
    },
  ),
  make(
    "roman",
    -1,
    "Science",
    "News",
    "Roman telescope reveals its first views of the sky",
    "",
    1,
    309,
    "technology science camera telescope infrared NASA astronomy space",
    "NASA has presented seven early images from the Nancy Grace Roman Space Telescope. One mosaic shows the Carina Nebula in infrared, revealing structures behind interstellar dust. Another captures millions of stars in the Large Magellanic Cloud. The agency’s release includes the full set of observations.",
    "",
    {
      created: Date.UTC(2026, 11, 7),
      source:
        "https://www.nasa.gov/news-release/nasa-releases-first-images-from-nancy-grace-roman-space-telescope/",
      related: ["earth", "moon", "space"],
    },
  ),
  make(
    "frame",
    13,
    "Design",
    "Text",
    "A design exercise for the next ten minutes",
    "",
    1,
    83,
    "creative practice typography design",
    "Pick a printed ticket, a receipt or a restaurant menu. Rebuild the hierarchy using one typeface, two sizes and no colour. Then ask someone which line they notice first.",
    "",
  ),
  ...(
    [
      [
        "reflections",
        5,
        "Photography",
        "How do you control glare in night shots at the Riverfront?",
        "I want to keep the colours of the bridge without turning the water into one big white streak. What would you change first?",
        "bridge camera lanterns",
      ],
      [
        "dawn",
        2,
        "Travel",
        "Where would you go for a sunrise walk?",
        "My favourite routes end somewhere quiet with a view. What is your closest early morning escape?",
        "alpine coast stepwell",
      ],
      [
        "materials",
        1,
        "Design",
        "Which everyday object deserves a clear shell?",
        "I keep coming back to mechanical switches. What would you like to see inside?",
        "transparent metal silicon",
      ],
      [
        "listening",
        4,
        "Music",
        "What’s the one album you never shuffle?",
        "I am putting together a listening club. Which record needs the running order the artist gave it?",
        "after vinyl orbit",
      ],
      [
        "scale",
        7,
        "Architecture",
        "How do you show the size of a space?",
        "Figures, doors, shadows, or a familiar object? Tell us about a photograph that made you feel small.",
        "curves stepwell alpine",
      ],
      [
        "space",
        15,
        "Science",
        "Which view of Earth changed your perspective?",
        "I always come back to the thin edge of blue over the clouds. Share a mission or an image worth looking up.",
        "earth moon roman",
      ],
      [
        "pocket",
        6,
        "Technology",
        "When do you turn off automatic photo processing?",
        "My phone gets the sky right but sometimes flattens the shadows. Which setting gives you more control?",
        "silicon camera bridge",
      ],
      [
        "action",
        8,
        "Sports",
        "One action shot or a burst of frames?",
        "For skating, do you plan the exact moment or pick the frame afterwards?",
        "skate surf camera",
      ],
    ] as [string, number, string, string, string, string][]
  ).map(([id, a, t, title, desc, related], i) =>
    make(id, a, t, "Discussion", title, "", 1, 72 - i * 5, related, desc, "", {
      related: related.split(" "),
    }),
  ),
];
export const sampleReplies: Reply[] = (
  [
    [
      "reflections",
      0,
      "I usually shift a few steps left or right first. It changes the angle of the brightest reflections without sacrificing the colour.",
    ],
    [
      "reflections",
      12,
      "Try exposing for the coloured lights, then lift only the darker parts in the edit.",
    ],
    [
      "dawn",
      5,
      "The riverfront before the cycle lanes fill up. At that hour every turn has different light.",
    ],
    [
      "materials",
      6,
      "A mechanical keyboard. I want to see the springs compress.",
    ],
    [
      "listening",
      11,
      "Discovery by Daft Punk. I always let the whole record play.",
    ],
    ["scale", 2, "A tiny figure in a patch of light is my favourite trick."],
    [
      "space",
      0,
      "The Apollo 8 Earthrise photograph. Seeing the Moon as a foreground changes everything.",
    ],
    [
      "pocket",
      1,
      "When I’m photographing a bright window, I like to leave the room dark.",
    ],
    [
      "action",
      14,
      "I plan the frame and shoot a short burst as the board comes up.",
    ],
    [
      "alpine",
      5,
      "The orange jacket is such a good reference for the scale of those peaks.",
    ],
    [
      "transparent",
      3,
      "The idea of treating the cable like a line in a drawing really stuck with me.",
    ],
    ["after", 4, "That little answering synth melody is my favourite part."],
  ] as [string, number, string][]
).map(([post, avatar, content], i) => ({
  id: "sample" + i,
  post,
  avatar,
  author: artists[avatar],
  content,
}));
