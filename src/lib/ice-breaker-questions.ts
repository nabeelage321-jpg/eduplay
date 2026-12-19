/**
 * Ice Breaker Questions — pure question bank and round logic for
 * the standalone tool page (/tools/ice-breaker-questions),
 * 2026-12-19.
 *
 * Targets the "ice breaker questions" classroom search intent: a
 * teacher wants friendly questions that get children talking at
 * the start of a lesson, a morning meeting or a new term. Every
 * question here is original and written to be answered by a child
 * in one sentence — no copied lists, nothing personal or scary,
 * nothing about money or winning over other children.
 *
 * Nothing is saved on the server. A round lives only in the
 * browser tab; there is no score, because there is no wrong
 * answer.
 */

export type IceBreakerCategory =
  | 'get-to-know-you'
  | 'funny-silly'
  | 'school-learning'
  | 'dreams-imagination'
  | 'this-or-that'

export interface IceBreakerQuestion {
  category: IceBreakerCategory
  /** The question, short enough to read aloud from the board. */
  text: string
  emoji: string
}

export const ICE_BREAKER_CATEGORIES: {
  id: IceBreakerCategory | 'all'
  label: string
  emoji: string
}[] = [
  { id: 'all', label: 'All questions', emoji: '🎲' },
  { id: 'get-to-know-you', label: 'Get to know you', emoji: '👋' },
  { id: 'funny-silly', label: 'Funny & silly', emoji: '😂' },
  { id: 'school-learning', label: 'School & learning', emoji: '📚' },
  { id: 'dreams-imagination', label: 'Dreams & imagination', emoji: '💭' },
  { id: 'this-or-that', label: 'Quick this or that', emoji: '⚡' },
]

/** Questions in one round of the picker. */
export const ICE_BREAKER_ROUND_SIZE = 10

export const ICE_BREAKER_QUESTIONS: IceBreakerQuestion[] = [
  // Get to know you
  { category: 'get-to-know-you', text: 'What is your favourite colour, and what does it remind you of?', emoji: '🎨' },
  { category: 'get-to-know-you', text: 'What food could you happily eat every single day?', emoji: '🍽️' },
  { category: 'get-to-know-you', text: 'Who makes you laugh the most?', emoji: '😄' },
  { category: 'get-to-know-you', text: 'What is the best thing about your best friend?', emoji: '👫' },
  { category: 'get-to-know-you', text: 'What do you like to do on a rainy day?', emoji: '🌧️' },
  { category: 'get-to-know-you', text: 'What is your favourite song to sing along to?', emoji: '🎤' },
  { category: 'get-to-know-you', text: 'What animal would you choose as a pet if you could pick any?', emoji: '🐾' },
  { category: 'get-to-know-you', text: 'What is something you are really good at?', emoji: '⭐' },
  { category: 'get-to-know-you', text: 'What makes a perfect weekend for you?', emoji: '🌤️' },
  { category: 'get-to-know-you', text: 'What is your favourite place to visit?', emoji: '🗺️' },
  { category: 'get-to-know-you', text: 'What is the tastiest thing you have ever eaten?', emoji: '😋' },
  { category: 'get-to-know-you', text: 'What game do you never get tired of playing?', emoji: '🎲' },
  { category: 'get-to-know-you', text: 'What is your favourite season, and why?', emoji: '🍂' },
  { category: 'get-to-know-you', text: 'What do you like most about your home?', emoji: '🏠' },
  { category: 'get-to-know-you', text: 'What is a kind thing someone did for you recently?', emoji: '💛' },
  { category: 'get-to-know-you', text: 'What hobby would you like to try one day?', emoji: '🧶' },
  { category: 'get-to-know-you', text: 'What is your favourite smell in the whole world?', emoji: '👃' },
  { category: 'get-to-know-you', text: 'If your name could mean something, what would you like it to mean?', emoji: '✨' },
  // Funny & silly
  { category: 'funny-silly', text: 'What is the silliest face you can make?', emoji: '🤪' },
  { category: 'funny-silly', text: 'If you had a pet dinosaur, what would you name it?', emoji: '🦕' },
  { category: 'funny-silly', text: 'What would you do if your shoes could talk?', emoji: '👟' },
  { category: 'funny-silly', text: 'What is the funniest sound you can make?', emoji: '🔊' },
  { category: 'funny-silly', text: 'If spaghetti grew on trees, what would you do?', emoji: '🍝' },
  { category: 'funny-silly', text: 'What would a banana say if it could talk?', emoji: '🍌' },
  { category: 'funny-silly', text: 'If you could swap places with a cat for a day, what would you do first?', emoji: '🐱' },
  { category: 'funny-silly', text: 'What is the weirdest food combination you can imagine?', emoji: '🥴' },
  { category: 'funny-silly', text: 'If your hair changed colour every day, what colour would today be?', emoji: '💇' },
  { category: 'funny-silly', text: 'What dance move would you invent?', emoji: '💃' },
  { category: 'funny-silly', text: 'If frogs could fly, where would they go?', emoji: '🐸' },
  { category: 'funny-silly', text: 'What would you put in a sandwich for a giant?', emoji: '🥪' },
  { category: 'funny-silly', text: 'If you had three arms, what would the extra one do?', emoji: '🖐️' },
  { category: 'funny-silly', text: 'What noise would a sleepy elephant make?', emoji: '🐘' },
  { category: 'funny-silly', text: 'If clouds were made of cotton candy, what flavour would you pick?', emoji: '☁️' },
  { category: 'funny-silly', text: 'What would you teach a penguin to do?', emoji: '🐧' },
  { category: 'funny-silly', text: 'If you could wear a costume every day, what would it be?', emoji: '🦸' },
  { category: 'funny-silly', text: 'What is the silliest word you know?', emoji: '🗯️' },
  // School & learning
  { category: 'school-learning', text: 'What is your favourite subject, and what do you like about it?', emoji: '📖' },
  { category: 'school-learning', text: 'What is something new you learned this week?', emoji: '💡' },
  { category: 'school-learning', text: 'Which book would you read again and again?', emoji: '📚' },
  { category: 'school-learning', text: 'What do you want to get better at this year?', emoji: '🎯' },
  { category: 'school-learning', text: 'Who is a teacher you will always remember?', emoji: '🍎' },
  { category: 'school-learning', text: 'What is the most interesting fact you know?', emoji: '🧠' },
  { category: 'school-learning', text: 'If you could teach one lesson, what would it be about?', emoji: '👩‍🏫' },
  { category: 'school-learning', text: 'What do you like best about break time?', emoji: '⚽' },
  { category: 'school-learning', text: 'What word do you find hard to spell?', emoji: '🔤' },
  { category: 'school-learning', text: 'Which story character would you like to meet?', emoji: '🐉' },
  { category: 'school-learning', text: 'What is your favourite thing to draw?', emoji: '✏️' },
  { category: 'school-learning', text: 'What question would you ask a scientist?', emoji: '🔬' },
  { category: 'school-learning', text: 'What helps you concentrate when work feels hard?', emoji: '🧘' },
  { category: 'school-learning', text: 'What is the best team game you have played at school?', emoji: '🏃' },
  { category: 'school-learning', text: 'If your classroom could have one new thing, what would it be?', emoji: '🪟' },
  { category: 'school-learning', text: 'What language would you like to learn?', emoji: '🌍' },
  { category: 'school-learning', text: 'What is something you can teach a friend?', emoji: '🤝' },
  { category: 'school-learning', text: 'What made you proud at school recently?', emoji: '🏅' },
  // Dreams & imagination
  { category: 'dreams-imagination', text: 'If you could fly anywhere, where would you go first?', emoji: '🕊️' },
  { category: 'dreams-imagination', text: 'What job would you love to do when you grow up?', emoji: '🚀' },
  { category: 'dreams-imagination', text: 'If you found a magic lamp, what would your first wish be?', emoji: '🪔' },
  { category: 'dreams-imagination', text: 'What would your dream treehouse have inside?', emoji: '🌳' },
  { category: 'dreams-imagination', text: 'If you could visit any planet, which one would you choose?', emoji: '🪐' },
  { category: 'dreams-imagination', text: 'What superpower would help people the most?', emoji: '🦸' },
  { category: 'dreams-imagination', text: 'If you could build any invention, what would it do?', emoji: '🛠️' },
  { category: 'dreams-imagination', text: 'What would you do with a whole day of no rules?', emoji: '🎈' },
  { category: 'dreams-imagination', text: 'If animals could talk, which one would you chat with?', emoji: '🦜' },
  { category: 'dreams-imagination', text: 'What treasure would you bury for someone to find?', emoji: '🗺️' },
  { category: 'dreams-imagination', text: 'If you could live in a story, which story would it be?', emoji: '🏰' },
  { category: 'dreams-imagination', text: 'What would you name a new star?', emoji: '⭐' },
  { category: 'dreams-imagination', text: 'If you had a robot helper, what would it do for you?', emoji: '🤖' },
  { category: 'dreams-imagination', text: 'What does your perfect birthday look like?', emoji: '🎂' },
  { category: 'dreams-imagination', text: 'If you could shrink to the size of an ant, where would you explore?', emoji: '🐜' },
  { category: 'dreams-imagination', text: 'What kind of shop would you open one day?', emoji: '🏪' },
  { category: 'dreams-imagination', text: 'If you could talk to your future self, what would you ask?', emoji: '🔮' },
  { category: 'dreams-imagination', text: 'What is one dream you hope comes true?', emoji: '🌈' },
  // Quick this or that
  { category: 'this-or-that', text: 'Beach or mountains?', emoji: '🏖️' },
  { category: 'this-or-that', text: 'Cats or dogs?', emoji: '🐶' },
  { category: 'this-or-that', text: 'Morning person or night owl?', emoji: '🦉' },
  { category: 'this-or-that', text: 'Sweet or salty snacks?', emoji: '🍿' },
  { category: 'this-or-that', text: 'Reading a book or watching a film?', emoji: '🎬' },
  { category: 'this-or-that', text: 'Summer or winter?', emoji: '☀️' },
  { category: 'this-or-that', text: 'Singing or dancing?', emoji: '🎵' },
  { category: 'this-or-that', text: 'City or countryside?', emoji: '🌆' },
  { category: 'this-or-that', text: 'Football or cricket?', emoji: '⚽' },
  { category: 'this-or-that', text: 'Ice cream or cake?', emoji: '🍦' },
  { category: 'this-or-that', text: 'Drawing or building?', emoji: '🧱' },
  { category: 'this-or-that', text: 'Rain or sunshine?', emoji: '🌦️' },
  { category: 'this-or-that', text: 'Train ride or boat ride?', emoji: '🚂' },
  { category: 'this-or-that', text: 'Chocolate or cheese?', emoji: '🍫' },
  { category: 'this-or-that', text: 'Hide and seek or tag?', emoji: '🙈' },
  { category: 'this-or-that', text: 'Bicycle or scooter?', emoji: '🚲' },
  { category: 'this-or-that', text: 'Pancakes or waffles?', emoji: '🥞' },
  { category: 'this-or-that', text: 'Stars or rainbows?', emoji: '🌟' },
]

/** Friendly prompts shown under each question. */
export const ICE_BREAKER_PROMPT_LINES = [
  'Answer in one sentence, then ask a friend the same question.',
  'There is no wrong answer — say the first thing that pops into your head.',
  'Tell a partner, then listen to their answer.',
  'Shout it out together on the count of three!',
  'Add one reason: “because…”.',
  'Find someone whose answer is the same as yours.',
  'Draw your answer after you say it.',
  'Pass the question to the person next to you.',
]

/** Questions in one category, or all of them. */
export function iceBreakerQuestionsFor(
  category: IceBreakerCategory | 'all',
): IceBreakerQuestion[] {
  if (category === 'all') return [...ICE_BREAKER_QUESTIONS]
  return ICE_BREAKER_QUESTIONS.filter((q) => q.category === category)
}

/**
 * Fisher-Yates shuffle returning a new array. `rng` is injectable
 * so tests can pin the order; it must return values in [0, 1).
 */
export function shuffleIceBreaker<T>(
  items: readonly T[],
  rng: () => number = Math.random,
): T[] {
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
export function buildIceBreakerRound(
  category: IceBreakerCategory | 'all',
  rng: () => number = Math.random,
): IceBreakerQuestion[] {
  return shuffleIceBreaker(iceBreakerQuestionsFor(category), rng).slice(
    0,
    ICE_BREAKER_ROUND_SIZE,
  )
}

/** Deterministic prompt line for a question index within a round. */
export function iceBreakerPromptLine(roundIndex: number): string {
  const i =
    ((roundIndex % ICE_BREAKER_PROMPT_LINES.length) +
      ICE_BREAKER_PROMPT_LINES.length) %
    ICE_BREAKER_PROMPT_LINES.length
  return ICE_BREAKER_PROMPT_LINES[i]
}
