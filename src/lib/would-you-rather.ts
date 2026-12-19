/**
 * Would You Rather for Kids — pure question bank and round logic for
 * the standalone tool page (/tools/would-you-rather-for-kids),
 * 2026-12-19.
 *
 * Targets the "would you rather for kids" classroom search intent:
 * a teacher or parent wants silly either/or questions children can
 * answer out loud. Every question here is original and written to
 * be age-appropriate — no copied lists, nothing scary, nothing
 * about money or winning over other children.
 *
 * Nothing is saved on the server. A round lives only in the
 * browser tab; there is no score, because there is no wrong answer.
 */

export type WyrCategory = 'animals' | 'food' | 'superpowers' | 'school-fun'

export interface WyrQuestion {
  category: WyrCategory
  /** First choice, e.g. "Ride a friendly elephant". */
  a: string
  emojiA: string
  /** Second choice, e.g. "Swim with dolphins". */
  b: string
  emojiB: string
}

export const WYR_CATEGORIES: { id: WyrCategory | 'all'; label: string; emoji: string }[] = [
  { id: 'all', label: 'All questions', emoji: '🎲' },
  { id: 'animals', label: 'Animals', emoji: '🐘' },
  { id: 'food', label: 'Food', emoji: '🍕' },
  { id: 'superpowers', label: 'Superpowers', emoji: '🦸' },
  { id: 'school-fun', label: 'School & fun', emoji: '🎨' },
]

/** Questions in one round of the game. */
export const WYR_ROUND_SIZE = 10

export const WYR_QUESTIONS: WyrQuestion[] = [
  // Animals
  { category: 'animals', a: 'Ride a friendly elephant', emojiA: '🐘', b: 'Swim with dolphins', emojiB: '🐬' },
  { category: 'animals', a: 'Have a pet penguin', emojiA: '🐧', b: 'Have a pet panda', emojiB: '🐼' },
  { category: 'animals', a: 'Talk to birds', emojiA: '🐦', b: 'Talk to fish', emojiB: '🐠' },
  { category: 'animals', a: 'Fly like an eagle', emojiA: '🦅', b: 'Run like a cheetah', emojiB: '🐆' },
  { category: 'animals', a: 'Sleep in a treehouse with monkeys', emojiA: '🐒', b: 'Sleep in an igloo with penguins', emojiB: '🧊' },
  { category: 'animals', a: 'Have a tail like a monkey', emojiA: '🐵', b: 'Have wings like a butterfly', emojiB: '🦋' },
  { category: 'animals', a: 'Feed a giraffe', emojiA: '🦒', b: 'Cuddle a koala', emojiB: '🐨' },
  { category: 'animals', a: 'Be a lion for a day', emojiA: '🦁', b: 'Be a tiger for a day', emojiB: '🐯' },
  { category: 'animals', a: 'Have a horse that talks', emojiA: '🐴', b: 'Have a dog that sings', emojiB: '🐶' },
  { category: 'animals', a: 'Swim in the sea with turtles', emojiA: '🐢', b: 'Climb mountains with goats', emojiB: '🐐' },
  { category: 'animals', a: 'Hear what cats are thinking', emojiA: '🐱', b: 'Hear what dogs are thinking', emojiB: '🐕' },
  { category: 'animals', a: 'Have feathers for hair', emojiA: '🪶', b: 'Have soft fur like a bear', emojiB: '🐻' },
  { category: 'animals', a: 'Race a rabbit', emojiA: '🐰', b: 'Race a turtle, slow and steady', emojiB: '🐢' },
  { category: 'animals', a: 'Live in a burrow with rabbits', emojiA: '🕳️', b: 'Live in a nest with owls', emojiB: '🦉' },
  { category: 'animals', a: 'Give a hippo a bath', emojiA: '🦛', b: 'Brush a zebra\u2019s stripes', emojiB: '🦓' },
  { category: 'animals', a: 'Have a kangaroo pocket', emojiA: '🦘', b: 'Have a squirrel\u2019s fluffy tail', emojiB: '🐿️' },
  { category: 'animals', a: 'Whistle like a songbird', emojiA: '🎶', b: 'Roar like a lion', emojiB: '🦁' },
  { category: 'animals', a: 'Pet a baby elephant', emojiA: '🐘', b: 'Pet a baby kangaroo', emojiB: '🦘' },
  // Food
  { category: 'food', a: 'Eat pizza every day', emojiA: '🍕', b: 'Eat burgers every day', emojiB: '🍔' },
  { category: 'food', a: 'Drink mango juice', emojiA: '🥭', b: 'Drink a strawberry milkshake', emojiB: '🍓' },
  { category: 'food', a: 'Have ice cream for breakfast', emojiA: '🍦', b: 'Have cake for breakfast', emojiB: '🍰' },
  { category: 'food', a: 'Eat only sweet foods', emojiA: '🍬', b: 'Eat only salty foods', emojiB: '🥨' },
  { category: 'food', a: 'Grow chocolate on trees', emojiA: '🍫', b: 'Grow candy in the garden', emojiB: '🍭' },
  { category: 'food', a: 'Have one giant cookie', emojiA: '🍪', b: 'Have one giant cupcake', emojiB: '🧁' },
  { category: 'food', a: 'Soup that never gets cold', emojiA: '🍲', b: 'Ice cream that never melts', emojiB: '🍨' },
  { category: 'food', a: 'Crunchy crisps', emojiA: '🥔', b: 'Chewy sweets', emojiB: '🍬' },
  { category: 'food', a: 'Breakfast in bed', emojiA: '🛏️', b: 'A picnic in the park', emojiB: '🧺' },
  { category: 'food', a: 'Make your own pizza', emojiA: '🍕', b: 'Make your own ice cream sundae', emojiB: '🍨' },
  { category: 'food', a: 'Eat a rainbow cake', emojiA: '🌈', b: 'Dip fruit in a chocolate fountain', emojiB: '🍫' },
  { category: 'food', a: 'Hot chocolate with marshmallows', emojiA: '☕', b: 'Cold lemonade on a hot day', emojiB: '🍋' },
  { category: 'food', a: 'Pancakes with honey', emojiA: '🥞', b: 'Waffles with berries', emojiB: '🧇' },
  { category: 'food', a: 'Taste a new fruit every week', emojiA: '🍍', b: 'Eat your favourite fruit every day', emojiB: '🍎' },
  { category: 'food', a: 'Bake cookies at home', emojiA: '🍪', b: 'Make sandwiches for a picnic', emojiB: '🥪' },
  { category: 'food', a: 'Spaghetti that twirls itself', emojiA: '🍝', b: 'Soup you drink with a straw', emojiB: '🥤' },
  { category: 'food', a: 'One giant watermelon', emojiA: '🍉', b: 'One giant mango', emojiB: '🥭' },
  { category: 'food', a: 'Cheese pizza', emojiA: '🧀', b: 'Veggie pizza', emojiB: '🫑' },
  // Superpowers
  { category: 'superpowers', a: 'Fly like a bird', emojiA: '🕊️', b: 'Turn invisible', emojiB: '👻' },
  { category: 'superpowers', a: 'Run super fast', emojiA: '⚡', b: 'Jump super high', emojiB: '🦘' },
  { category: 'superpowers', a: 'Breathe underwater', emojiA: '🫧', b: 'Walk through walls', emojiB: '🧱' },
  { category: 'superpowers', a: 'Talk to animals', emojiA: '🐾', b: 'Understand every language', emojiB: '🌍' },
  { category: 'superpowers', a: 'Freeze time for one hour', emojiA: '⏰', b: 'Visit the future for one hour', emojiB: '🚀' },
  { category: 'superpowers', a: 'Carry a whole house', emojiA: '🏠', b: 'Jump right over a house', emojiB: '🏡' },
  { category: 'superpowers', a: 'Make it rain when you clap', emojiA: '🌧️', b: 'Make it snow when you clap', emojiB: '❄️' },
  { category: 'superpowers', a: 'Shrink as tiny as an ant', emojiA: '🐜', b: 'Grow as tall as a tree', emojiB: '🌳' },
  { category: 'superpowers', a: 'Teleport to school', emojiA: '✨', b: 'Ride a flying carpet', emojiB: '🧞' },
  { category: 'superpowers', a: 'Change your hair colour with a blink', emojiA: '💇', b: 'Change your voice like a cartoon', emojiB: '🎤' },
  { category: 'superpowers', a: 'Never need sleep', emojiA: '🌙', b: 'Never get tired when running', emojiB: '🏃' },
  { category: 'superpowers', a: 'See through walls', emojiA: '👀', b: 'Hear whispers from far away', emojiB: '👂' },
  { category: 'superpowers', a: 'Control water', emojiA: '💧', b: 'Control the wind', emojiB: '🌬️' },
  { category: 'superpowers', a: 'Make your toys come alive', emojiA: '🧸', b: 'Make your drawings come alive', emojiB: '🖍️' },
  { category: 'superpowers', a: 'Walk on clouds', emojiA: '☁️', b: 'Slide down rainbows', emojiB: '🌈' },
  { category: 'superpowers', a: 'Remember everything you read', emojiA: '📚', b: 'Learn anything in one minute', emojiB: '⏱️' },
  { category: 'superpowers', a: 'Glow gently in the dark', emojiA: '🌟', b: 'Sparkle in the sunshine', emojiB: '☀️' },
  { category: 'superpowers', a: 'Build anything with blocks instantly', emojiA: '🧱', b: 'Fix anything with one touch', emojiB: '🔧' },
  // School & fun
  { category: 'school-fun', a: 'Draw all day', emojiA: '✏️', b: 'Sing all day', emojiB: '🎵' },
  { category: 'school-fun', a: 'Read stories yourself', emojiA: '📖', b: 'Listen to stories read aloud', emojiB: '👂' },
  { category: 'school-fun', a: 'Play football', emojiA: '⚽', b: 'Play cricket', emojiB: '🏏' },
  { category: 'school-fun', a: 'Build with blocks', emojiA: '🧱', b: 'Paint with bright colours', emojiB: '🎨' },
  { category: 'school-fun', a: 'Dance on a stage', emojiA: '💃', b: 'Act in a school play', emojiB: '🎭' },
  { category: 'school-fun', a: 'Maths puzzles', emojiA: '🔢', b: 'Word puzzles', emojiB: '🔤' },
  { category: 'school-fun', a: 'Ride a bicycle', emojiA: '🚲', b: 'Ride a scooter', emojiB: '🛴' },
  { category: 'school-fun', a: 'Splash in puddles', emojiA: '💦', b: 'Play in the snow', emojiB: '⛄' },
  { category: 'school-fun', a: 'Camp in a tent', emojiA: '⛺', b: 'Build a blanket fort', emojiB: '🏰' },
  { category: 'school-fun', a: 'Fly a kite', emojiA: '🪁', b: 'Blow giant bubbles', emojiB: '🫧' },
  { category: 'school-fun', a: 'Go on a treasure hunt', emojiA: '🗺️', b: 'Play hide and seek', emojiB: '🙈' },
  { category: 'school-fun', a: 'Write your own story', emojiA: '📝', b: 'Draw your own comic', emojiB: '💬' },
  { category: 'school-fun', a: 'Learn the piano', emojiA: '🎹', b: 'Learn the drums', emojiB: '🥁' },
  { category: 'school-fun', a: 'Swim in a pool', emojiA: '🏊', b: 'Zoom down a water slide', emojiB: '🛝' },
  { category: 'school-fun', a: 'Plant a tree', emojiA: '🌱', b: 'Grow a bed of flowers', emojiB: '🌸' },
  { category: 'school-fun', a: 'Board games with family', emojiA: '🎲', b: 'Games with friends', emojiB: '👫' },
  { category: 'school-fun', a: 'Jump rope', emojiA: '🤸', b: 'Hula hoop', emojiB: '⭕' },
  { category: 'school-fun', a: 'Be class helper for a week', emojiA: '🙋', b: 'Choose the class story book', emojiB: '📚' },
]

/** Fun lines shown after a choice. There is no wrong answer. */
export const WYR_RESULT_LINES = [
  'Great pick! Tell a friend why you chose it.',
  'Ooh, interesting! Who else would pick that?',
  'Bold choice! What would you do first?',
  'Nice one! Can you convince someone to join you?',
  'Fun pick! What is the best part about it?',
  'Good thinking! Would your teacher pick the same?',
  'Lovely choice! Draw a picture of it later.',
  'Super pick! Say your reason in one sentence.',
]

/** Questions in one category, or all of them. */
export function wyrQuestionsFor(category: WyrCategory | 'all'): WyrQuestion[] {
  if (category === 'all') return [...WYR_QUESTIONS]
  return WYR_QUESTIONS.filter((q) => q.category === category)
}

/**
 * Fisher-Yates shuffle returning a new array. `rng` is injectable
 * so tests can pin the order; it must return values in [0, 1).
 */
export function shuffleWyr<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/**
 * Build one round: shuffled questions from the chosen category,
 * capped at the round size, never repeating a question.
 */
export function buildWyrRound(
  category: WyrCategory | 'all',
  rng: () => number = Math.random,
): WyrQuestion[] {
  return shuffleWyr(wyrQuestionsFor(category), rng).slice(0, WYR_ROUND_SIZE)
}

/** Deterministic fun line for a question index within a round. */
export function wyrResultLine(roundIndex: number): string {
  const i = ((roundIndex % WYR_RESULT_LINES.length) + WYR_RESULT_LINES.length) % WYR_RESULT_LINES.length
  return WYR_RESULT_LINES[i]
}
