/**
 * Canonical option lists for the registration form.
 *
 * Shared by the form (renders options) and the API route (validates them), so
 * the two can never drift apart. Edit here and both update.
 *
 * Field naming convention sent to the API: each multi/single-select posts the
 * option `id`. Free-text fields post their raw string.
 */

export interface Option {
  id: string;
  label: string;
  emoji?: string;
  hint?: string;
}

export const GENDERS: Option[] = [
  { id: "male", label: "Male" },
  { id: "female", label: "Female" },
];

export const ETHNICITIES: Option[] = [
  { id: "chinese", label: "Chinese" },
  { id: "malay", label: "Malay" },
  { id: "batak", label: "Batak" },
  { id: "minang", label: "Minang" },
  { id: "javanese", label: "Javanese" },
  { id: "other", label: "Other" },
];

export const COMMUNICATION_STYLES: Option[] = [
  { id: "talk-a-lot", label: "Talk a lot", hint: "Saya biasanya…" },
  { id: "listen-more", label: "Listen more", hint: "Saya biasanya…" },
  { id: "depends-on-the-vibe", label: "Depends on the vibe", hint: "Saya biasanya…" },
];

export const PERSONALITIES: Option[] = [
  { id: "introvert", label: "Introvert" },
  { id: "extrovert", label: "Extrovert" },
  { id: "ambivert", label: "Ambivert" },
];

export const RELATIONSHIP_GOALS: Option[] = [
  { id: "serious-relationship", label: "Serious relationship" },
  { id: "new-friends", label: "New friends" },
  { id: "open-to-anything", label: "Open to anything" },
  { id: "just-seeing-where-it-goes", label: "Just seeing where it goes" },
];

export const INTERESTS: Option[] = [
  { id: "coffee", label: "Coffee", emoji: "☕" },
  { id: "food-hunting", label: "Food Hunting", emoji: "🍽️" },
  { id: "traveling", label: "Traveling", emoji: "✈️" },
  { id: "movies-series", label: "Movies & Series", emoji: "🎬" },
  { id: "music", label: "Music", emoji: "🎵" },
  { id: "reading", label: "Reading", emoji: "📚" },
  { id: "gaming", label: "Gaming", emoji: "🎮" },
  { id: "fitness-gym", label: "Fitness & Gym", emoji: "🏋️" },
  { id: "arts-creativity", label: "Arts & Creativity", emoji: "🎨" },
  { id: "photography", label: "Photography", emoji: "📷" },
  { id: "nature-hiking", label: "Nature & Hiking", emoji: "🌿" },
  { id: "pets-cat", label: "Pets", emoji: "🐱" },
  { id: "business-entrepreneurship", label: "Business & Entrepreneurship", emoji: "💼" },
  { id: "technology", label: "Technology", emoji: "💻" },
  { id: "live-music-concerts", label: "Live Music & Concerts", emoji: "🎤" },
  { id: "sports", label: "Sports", emoji: "⚽" },
  { id: "board-games", label: "Board Games", emoji: "🎲" },
  { id: "cultural-events", label: "Cultural Events", emoji: "🎭" },
  { id: "baking", label: "Baking", emoji: "🍳" },
  { id: "karaoke", label: "Karaoke", emoji: "🎤" },
  { id: "theatre", label: "Theatre", emoji: "🎭" },
  { id: "podcasts", label: "Podcasts", emoji: "🎧" },
  { id: "fishing", label: "Fishing", emoji: "🎣" },
  { id: "puzzles", label: "Puzzles", emoji: "🧩" },
  { id: "tabletop-games", label: "Tabletop Games", emoji: "🎲" },
  { id: "beach", label: "Beach", emoji: "🌊" },
  { id: "yoga-meditation", label: "Yoga & Meditation", emoji: "🧘" },
  { id: "cycling", label: "Cycling", emoji: "🚴" },
  { id: "running", label: "Running", emoji: "🏃" },
  { id: "playing-music", label: "Playing Music", emoji: "🎹" },
  { id: "gardening", label: "Gardening", emoji: "🪴" },
  { id: "writing", label: "Writing", emoji: "✍️" },
  { id: "pets-dog", label: "Pets", emoji: "🐶" },
];

export const CONVERSATION_TOPICS: Option[] = [
  { id: "travel", label: "Travel" },
  { id: "food", label: "Food" },
  { id: "career", label: "Career" },
  { id: "business", label: "Business" },
  { id: "music", label: "Music" },
  { id: "movies", label: "Movies" },
  { id: "books", label: "Books" },
  { id: "technology", label: "Technology" },
  { id: "psychology", label: "Psychology" },
  { id: "personal-growth", label: "Personal Growth" },
  { id: "sports", label: "Sports" },
  { id: "random-life-stories", label: "Random life stories" },
];

export const MAX_INTERESTS = 5;
export const MAX_TOPICS = 3;
export const MAX_PHOTO_MB = 10;
export const ABOUT_MIN_WORDS = 50;
export const ABOUT_MAX_WORDS = 150;
export const AGE_MIN = 21;
export const AGE_MAX = 40;
