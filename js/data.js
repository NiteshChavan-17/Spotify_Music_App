/**
 * Spotify App - Song Catalog Data
 * Rich multi-genre track list with lyrics, metadata, and audio synthesis configurations.
 */

const SONGS_DATA = [
  {
    id: "track-1",
    title: "Midnight City Lights",
    artist: "Aetheria",
    album: "Neon Echoes",
    genre: "Synthwave",
    duration: 215,
    year: 2024,
    plays: "4,821,902",
    cover: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80",
    accentColor: "#6366f1",
    secondaryColor: "#ec4899",
    chords: ["C4", "G4", "Am4", "F4"],
    bpm: 110,
    waveformType: "sawtooth",
    lyrics: [
      { time: 0, text: "♪ (Intro - Synth Wave pulsating) ♪" },
      { time: 12, text: "Neon reflections in the puddles below" },
      { time: 24, text: "Driving 90 down the coastal highway slow" },
      { time: 36, text: "The city lights are calling out our name" },
      { time: 48, text: "Nothing tonight is gonna feel the same" },
      { time: 60, text: "Midnight city lights, shine forever bright" },
      { time: 74, text: "Chasing shadows in the violet night" },
      { time: 90, text: "Lost in the rhythm, nowhere left to hide" },
      { time: 106, text: "Feel the electricity deep inside" },
      { time: 124, text: "♪ (Synth Solo & Arpeggio) ♪" },
      { time: 150, text: "Midnight city lights, guiding us home tonight" },
      { time: 180, text: "Fade out into the morning glow..." }
    ]
  },
  {
    id: "track-2",
    title: "Golden Hour Glow",
    artist: "Solace Trio",
    album: "Warm Breeze",
    genre: "Lo-Fi",
    duration: 184,
    year: 2024,
    plays: "12,430,119",
    cover: "https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&w=600&q=80",
    accentColor: "#f59e0b",
    secondaryColor: "#d97706",
    chords: ["F4", "E4", "D4", "C4"],
    bpm: 82,
    waveformType: "sine",
    lyrics: [
      { time: 0, text: "♪ (Vinyl crackle & Warm Rhodes chords) ♪" },
      { time: 15, text: "Sunlight pouring through the dusty blinds" },
      { time: 30, text: "Leaving every worry and fear behind" },
      { time: 45, text: "Coffee's getting cold but the melody's sweet" },
      { time: 60, text: "Tapping our shoes to the gentle beat" },
      { time: 78, text: "Golden hour glow, take it easy and slow" },
      { time: 96, text: "Nowhere else we'd rather go" },
      { time: 120, text: "Just you and me in this amber haze" },
      { time: 145, text: "Remembering all the simpler days" }
    ]
  },
  {
    id: "track-3",
    title: "Cybernetic Horizon",
    artist: "Kromatik",
    album: "Protocol 2099",
    genre: "Electronic",
    duration: 242,
    year: 2025,
    plays: "8,914,020",
    cover: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=600&q=80",
    accentColor: "#06b6d4",
    secondaryColor: "#3b82f6",
    chords: ["D4", "Bb3", "F4", "C4"],
    bpm: 128,
    waveformType: "square",
    lyrics: [
      { time: 0, text: "♪ (Data stream syncing... Initializing bassline) ♪" },
      { time: 16, text: "Silicon dreams in a holographic sphere" },
      { time: 32, text: "Signal transmission loud and clear" },
      { time: 48, text: "We break the firewall, jump the grid" },
      { time: 64, text: "Forget the digital scars they hid" },
      { time: 80, text: "Cybernetic horizon, laser beam skies" },
      { time: 98, text: "Can you see the future in my eyes?" },
      { time: 125, text: "♪ (Drop - Bass Modulation & Lead Glitch) ♪" },
      { time: 160, text: "Overclocked heartbeat, running the code" },
      { time: 195, text: "Lighting up the endless hyper-road" }
    ]
  },
  {
    id: "track-4",
    title: "Velvet Sky & Starlight",
    artist: "Luna Vance",
    album: "Nocturne Whispers",
    genre: "R&B",
    duration: 208,
    year: 2024,
    plays: "19,850,300",
    cover: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80",
    accentColor: "#8b5cf6",
    secondaryColor: "#c084fc",
    chords: ["Eb4", "C4", "F4", "Bb3"],
    bpm: 90,
    waveformType: "triangle",
    lyrics: [
      { time: 0, text: "♪ (Smooth electric piano & finger snaps) ♪" },
      { time: 14, text: "Tell me what you're thinking when the moon is high" },
      { time: 28, text: "Catch your reflection across the velvet sky" },
      { time: 42, text: "No games to play, no walls to keep" },
      { time: 56, text: "Promised my heart before I fell asleep" },
      { time: 70, text: "Velvet sky, whisper sweet harmonies" },
      { time: 92, text: "Floating like a feather on the midnight breeze" },
      { time: 120, text: "Hold onto the starlight, don't let it slip away" },
      { time: 150, text: "Stay with me until the break of day" }
    ]
  },
  {
    id: "track-5",
    title: "Electric Youth Anthem",
    artist: "The Velocity",
    album: "Overdrive",
    genre: "Rock",
    duration: 198,
    year: 2023,
    plays: "31,200,450",
    cover: "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?auto=format&fit=crop&w=600&q=80",
    accentColor: "#ef4444",
    secondaryColor: "#f97316",
    chords: ["E4", "G4", "A4", "C4"],
    bpm: 140,
    waveformType: "sawtooth",
    lyrics: [
      { time: 0, text: "♪ (Distorted Guitar Riff & Drum Fill) ♪" },
      { time: 10, text: "Crank the amplifier up to ten" },
      { time: 22, text: "We're breaking out of the cage again" },
      { time: 34, text: "Sparks in the wiring, fire on the stage" },
      { time: 46, text: "Tearing out the pages of a quiet age" },
      { time: 58, text: "This is the anthem! The electric youth roar!" },
      { time: 75, text: "Shaking the foundations from ceiling to floor!" },
      { time: 98, text: "♪ (Guitar Solo Section) ♪" },
      { time: 130, text: "Never backing down, never gonna compromise" },
      { time: 160, text: "Watch the revolution ignite the skies!" }
    ]
  },
  {
    id: "track-6",
    title: "Summer Nostalgia",
    artist: "Kai & The Coast",
    album: "Pacific Reverie",
    genre: "Indie",
    duration: 175,
    year: 2024,
    plays: "15,102,900",
    cover: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80",
    accentColor: "#10b981",
    secondaryColor: "#34d399",
    chords: ["G4", "B4", "C4", "D4"],
    bpm: 98,
    waveformType: "sine",
    lyrics: [
      { time: 0, text: "♪ (Acoustic strums & ocean waves) ♪" },
      { time: 12, text: "Salt on our skin and sand in our shoes" },
      { time: 25, text: "Singing away all our summertime blues" },
      { time: 38, text: "Polaroid pictures taped on the dash" },
      { time: 52, text: "Chasing the sunset before it turns to ash" },
      { time: 68, text: "Summer nostalgia, never fade away" },
      { time: 85, text: "Wish we could live in this golden yesterday" },
      { time: 110, text: "Warm wind blowing through your hair" },
      { time: 135, text: "Carefree spirits in the open air" }
    ]
  },
  {
    id: "track-7",
    title: "Heartbeat Euphoria",
    artist: "Astral Pop",
    album: "Prism & Mirrors",
    genre: "Pop",
    duration: 205,
    year: 2025,
    plays: "44,680,110",
    cover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80",
    accentColor: "#ec4899",
    secondaryColor: "#f43f5e",
    chords: ["A4", "F4", "C4", "G4"],
    bpm: 122,
    waveformType: "sawtooth",
    lyrics: [
      { time: 0, text: "♪ (Punchy 4-on-the-floor beat & hook) ♪" },
      { time: 14, text: "Every time you walk into the room" },
      { time: 26, text: "All the flowers start to burst in bloom" },
      { time: 38, text: "I can feel the bassline taking over me" },
      { time: 50, text: "Like a kaleidoscope of sweet gravity" },
      { time: 62, text: "Heartbeat euphoria! Taking off tonight!" },
      { time: 78, text: "Dancing in the glitter and the disco light!" },
      { time: 102, text: "Can't stop the feeling, pulling me in close" },
      { time: 130, text: "You're the melody that I love the most!" }
    ]
  },
  {
    id: "track-8",
    title: "Shadows in Tokyo",
    artist: "Kenshi Flow",
    album: "Shinjuku Underground",
    genre: "Hip-Hop",
    duration: 192,
    year: 2024,
    plays: "22,940,000",
    cover: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=600&q=80",
    accentColor: "#e11d48",
    secondaryColor: "#be123c",
    chords: ["E4", "C4", "A4", "B3"],
    bpm: 88,
    waveformType: "triangle",
    lyrics: [
      { time: 0, text: "♪ (808 Sub-bass & Koto pluck sample) ♪" },
      { time: 11, text: "Raindrops hitting the umbrella at three AM" },
      { time: 24, text: "Walking through Shibuya, counting every gem" },
      { time: 38, text: "Lines on the ledger, hustle never rests" },
      { time: 52, text: "Pass every obstacle and pass all the tests" },
      { time: 66, text: "Shadows in Tokyo, moving in the dark" },
      { time: 82, text: "Every spoken word leaving a permanent mark" },
      { time: 104, text: "Grinding till the skyline blushes into dawn" },
      { time: 132, text: "King of the concrete, moving like a pawn" }
    ]
  }
];

const GENRES = [
  { id: "all", name: "All Tracks", icon: "disc", color: "#1ed760" },
  { id: "Synthwave", name: "Synthwave", icon: "sparkles", color: "#6366f1" },
  { id: "Lo-Fi", name: "Lo-Fi Chill", icon: "coffee", color: "#f59e0b" },
  { id: "Electronic", name: "Electronic", icon: "zap", color: "#06b6d4" },
  { id: "R&B", name: "R&B & Soul", icon: "moon", color: "#8b5cf6" },
  { id: "Rock", name: "Rock & Alt", icon: "flame", color: "#ef4444" },
  { id: "Indie", name: "Indie Coastal", icon: "sun", color: "#10b981" },
  { id: "Pop", name: "Pop Bangers", icon: "heart", color: "#ec4899" },
  { id: "Hip-Hop", name: "Hip-Hop", icon: "headphones", color: "#e11d48" }
];

const PLAYLISTS = [
  {
    id: "playlist-todays-top",
    name: "Today's Top Hits",
    desc: "The hottest tracks right now across all genres with millions of plays.",
    cover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=400&q=80",
    trackIds: ["track-7", "track-1", "track-5", "track-4", "track-8"]
  },
  {
    id: "playlist-chill-vibes",
    name: "Deep Focus & Chill",
    desc: "Peaceful beats, warm rhodes chords and soothing lo-fi for study and relaxation.",
    cover: "https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&w=400&q=80",
    trackIds: ["track-2", "track-6", "track-4"]
  },
  {
    id: "playlist-night-drive",
    name: "Midnight Highway Drive",
    desc: "Electronic and synthwave grooves under neon lights and moonlit streets.",
    cover: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=400&q=80",
    trackIds: ["track-1", "track-3", "track-8"]
  },
  {
    id: "playlist-energy-boost",
    name: "High Voltage Energy",
    desc: "Rock, overdrive, and high-energy anthems to power through your day.",
    cover: "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?auto=format&fit=crop&w=400&q=80",
    trackIds: ["track-5", "track-3", "track-7"]
  }
];

const THEMES = [
  {
    id: "spotify-dark",
    name: "Spotify Classic",
    description: "Signature onyx dark with vibrant Spotify emerald green",
    previewColor: "#1ed760",
    badge: "Default"
  },
  {
    id: "clean-light",
    name: "Clean Light",
    description: "Sleek porcelain daylight theme with crisp emerald accents",
    previewColor: "#10b981",
    badge: "Light"
  },
  {
    id: "midnight-nebula",
    name: "Midnight Nebula",
    description: "Deep space obsidian with neon violet and indigo glow",
    previewColor: "#8b5cf6",
    badge: "Neon"
  },
  {
    id: "emerald-luxe",
    name: "Emerald Luxe",
    description: "Opulent velvet forest green with gold & mint accents",
    previewColor: "#059669",
    badge: "Luxe"
  },
  {
    id: "cyberpunk-neon",
    name: "Cyberpunk 2099",
    description: "High-contrast dark synth with electric cyan & hot pink",
    previewColor: "#06b6d4",
    badge: "Cyber"
  }
];
