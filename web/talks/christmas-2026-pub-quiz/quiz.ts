export type IntroSceneName = 'globe' | 'stage' | 'lab' | 'street' | 'tree'

export interface Question {
  /** Also the name of its scene file in scenes/questions/ */
  id: string
  q: string
  options?: string[]
  /** For multiple choice, must match one of `options`. Use an array for multi-part answers. */
  answer: string | string[]
  /** Time to hear the question and answer it */
  seconds: number
  /** Shown in the presenter's notes */
  fact: string
}

export interface Round {
  id: string
  title: string
  tagline: string
  scene: IntroSceneName
  questions: Question[]
}

export const rounds: Round[] = [
  {
    id: 'geography',
    title: 'Geography',
    tagline: 'How well do you know the world?',
    scene: 'globe',
    questions: [
      { id: 'world-cup-hosts', q: 'Which three countries co-hosted the 2026 men’s football World Cup?', answer: ['USA', 'Canada', 'Mexico'], seconds: 40, fact: 'The first World Cup with three hosts, and the first with 48 teams.' },
      { id: 'capital-of-australia', q: 'What is the capital of Australia?', options: ['Sydney', 'Canberra', 'Melbourne', 'Perth'], answer: 'Canberra', seconds: 25, fact: 'Chosen as a compromise between Sydney and Melbourne.' },
      { id: 'largest-population', q: 'Which country has the largest population in the world?', answer: 'India', seconds: 25, fact: 'The UN estimates it overtook China in 2023.' },
      { id: 'longest-border', q: 'Which two countries share the world’s longest land border?', answer: ['Canada', 'USA'], seconds: 30, fact: 'Nearly 8,900 km, including the Alaska stretch.' },
      { id: 'kilimanjaro', q: 'Mount Kilimanjaro is in which country?', options: ['Kenya', 'Uganda', 'Tanzania', 'Ethiopia'], answer: 'Tanzania', seconds: 30, fact: 'Africa’s highest mountain, close to the Kenyan border.' },
      { id: 'two-continents', q: 'Which city sits on both Europe and Asia?', options: ['Athens', 'Cairo', 'Istanbul', 'Moscow'], answer: 'Istanbul', seconds: 25, fact: 'The Bosphorus runs between its two sides.' },
      { id: 'smallest-country', q: 'What is the smallest country in the world?', answer: 'Vatican City', seconds: 25, fact: 'About 0.44 square km.' },
      { id: 'missing-letter', q: 'Which letter does not appear in the name of any U.S. state?', options: ['Q', 'J', 'X', 'Z'], answer: 'Q', seconds: 45, fact: 'J is in New Jersey, X in Texas and Z in Arizona.' },
      { id: 'machu-picchu', q: 'In which country would you find Machu Picchu?', options: ['Bolivia', 'Peru', 'Ecuador', 'Mexico'], answer: 'Peru', seconds: 25, fact: 'A 15th-century Inca site high in the Andes.' },
      { id: 'tallest-waterfall', q: 'Angel Falls, the world’s tallest waterfall, is in which country?', options: ['Brazil', 'Guyana', 'Venezuela', 'Colombia'], answer: 'Venezuela', seconds: 30, fact: 'It drops 979 metres.' },
      { id: 'island-state', q: 'Which U.S. state is made up entirely of islands?', answer: 'Hawaii', seconds: 25, fact: 'It has eight main islands.' },
      { id: 'marrakesh', q: 'Which country are the cities of Marrakesh and Casablanca in?', answer: 'Morocco', seconds: 25, fact: 'Neither is the capital. That’s Rabat.' },
    ],
  },
  {
    id: 'culture',
    title: 'Culture',
    tagline: 'How cultured are you?',
    scene: 'stage',
    questions: [
      { id: 'world-cup-winner', q: 'Which country won the 2026 men’s football World Cup?', options: ['Argentina', 'Spain', 'France', 'England'], answer: 'Spain', seconds: 25, fact: 'They beat Argentina 1–0 after extra time. England came third.' },
      { id: 'eurovision', q: 'Which country won Eurovision in 2026?', options: ['Israel', 'Romania', 'Bulgaria', 'Australia'], answer: 'Bulgaria', seconds: 30, fact: 'DARA won in Vienna. It was Bulgaria’s first win.' },
      { id: 'word-of-the-year', q: 'What was the Oxford Word of the Year for 2026?', options: ['Slopaganda', 'Doomerism', 'Rage bait', 'Brain rot'], answer: 'Slopaganda', seconds: 35, fact: 'It means low-quality propaganda made with AI. Rage bait won in 2025 and brain rot in 2024.' },
      { id: 'top-film', q: 'Which was the highest-grossing film of 2026?', options: ['The Odyssey', 'Spider-Man: Brand New Day', 'Toy Story 5', 'Avengers: Doomsday'], answer: 'Spider-Man: Brand New Day', seconds: 35, fact: 'About $2.5 billion so far. Avengers: Doomsday is still in cinemas but well behind.' },
      { id: 'mona-lisa', q: 'Who painted the Mona Lisa?', answer: 'Leonardo da Vinci', seconds: 20, fact: 'It hangs in the Louvre in Paris.' },
      { id: 'piano-keys', q: 'How many keys are on a standard piano?', options: ['66', '76', '88', '96'], answer: '88', seconds: 30, fact: '52 white and 36 black.' },
      { id: 'four-beatles', q: 'Name all four members of the Beatles.', answer: ['John Lennon', 'Paul McCartney', 'George Harrison', 'Ringo Starr'], seconds: 40, fact: 'First names are fine.' },
      { id: 'bohemian-rhapsody', q: 'Which band recorded Bohemian Rhapsody?', answer: 'Queen', seconds: 20, fact: 'It was the UK Christmas number one in both 1975 and 1991.' },
      { id: 'captain-hook', q: 'In Peter Pan, what has the crocodile swallowed?', answer: 'A clock', seconds: 25, fact: 'The ticking warns Captain Hook.' },
      { id: 'monopoly', q: 'What is the most expensive property on a UK Monopoly board?', options: ['Park Lane', 'Mayfair', 'Bond Street', 'Piccadilly'], answer: 'Mayfair', seconds: 25, fact: 'It costs £400.' },
      { id: 'matilda', q: 'Who wrote Matilda and The BFG?', answer: 'Roald Dahl', seconds: 20, fact: 'He grew up in Cardiff.' },
      { id: 'one-under-par', q: 'In golf, what is one stroke under par called?', options: ['Bogey', 'Eagle', 'Birdie', 'Albatross'], answer: 'Birdie', seconds: 25, fact: 'Two under is an eagle, and three under an albatross.' },
    ],
  },
  {
    id: 'science',
    title: 'Science',
    tagline: 'Were you paying attention in science?',
    scene: 'lab',
    questions: [
      { id: 'around-the-moon', q: 'How many astronauts flew around the Moon on Artemis II in April 2026?', options: ['2', '3', '4', '7'], answer: '4', seconds: 30, fact: 'The first people to travel to the Moon in over 50 years.' },
      { id: 'ice-detector', q: 'The 2026 Physics Nobel was for a detector buried in ice. On which continent?', answer: 'Antarctica', seconds: 35, fact: 'Francis Halzen won for IceCube, which detects neutrinos at the South Pole.' },
      { id: 'hottest-planet', q: 'Which is the hottest planet in our solar system?', options: ['Mercury', 'Mars', 'Venus', 'Jupiter'], answer: 'Venus', seconds: 30, fact: 'Its thick atmosphere traps heat, so it beats Mercury.' },
      { id: 'closest-star', q: 'What is the closest star to Earth?', answer: 'The Sun', seconds: 25, fact: 'A trick question. Proxima Centauri is the next closest.' },
      { id: 'human-bones', q: 'How many bones are in the adult human body?', options: ['186', '206', '226', '306'], answer: '206', seconds: 30, fact: 'Babies have more, and some fuse as they grow.' },
      { id: 'hardest-substance', q: 'What is the hardest natural substance on Earth?', answer: 'Diamond', seconds: 20, fact: 'It’s made of pure carbon.' },
      { id: 'octopus-hearts', q: 'How many hearts does an octopus have?', options: ['1', '2', '3', '8'], answer: '3', seconds: 25, fact: 'Two serve the gills and one serves the body.' },
      { id: 'largest-organ', q: 'What is the largest organ of the human body?', options: ['Skin', 'Liver', 'Lungs', 'Brain'], answer: 'Skin', seconds: 25, fact: 'The liver is the largest internal organ.' },
      { id: 'sunlight', q: 'Roughly how long does sunlight take to reach Earth?', options: ['8 seconds', '8 minutes', '8 hours', '8 days'], answer: '8 minutes', seconds: 30, fact: 'The Sun is about 150 million km away.' },
      { id: 'primary-light', q: 'What are the three primary colours of light?', answer: ['Red', 'Green', 'Blue'], seconds: 30, fact: 'Not red, yellow and blue. Those are for paint.' },
      { id: 'boiling-water', q: 'At what temperature does water boil in degrees Celsius?', options: ['90°C', '100°C', '110°C', '120°C'], answer: '100°C', seconds: 30, fact: 'At sea level. It boils at a lower temperature up a mountain.' },
      { id: 'liquid-metal', q: 'Which metal is liquid at room temperature?', options: ['Mercury', 'Lead', 'Tin', 'Zinc'], answer: 'Mercury', seconds: 25, fact: 'It used to be common in thermometers.' },
    ],
  },
  {
    id: 'london',
    title: 'London',
    tagline: 'We should all know something about where we live',
    scene: 'street',
    questions: [
      { id: 'central-line', q: 'What colour is the Central line on the Tube map?', options: ['Red', 'Blue', 'Green', 'Yellow'], answer: 'Red', seconds: 20, fact: 'Watch for people putting the Piccadilly’s blue.' },
      { id: 'shortest-line', q: 'Which is the shortest London Underground line?', options: ['Bakerloo', 'Waterloo & City', 'Victoria', 'Circle'], answer: 'Waterloo & City', seconds: 30, fact: 'It only has two stations.' },
      { id: 'big-ben', q: 'Strictly speaking, Big Ben is the name of what?', options: ['The tower', 'The clock', 'The bell', 'The architect'], answer: 'The bell', seconds: 25, fact: 'The tower is the Elizabeth Tower.' },
      { id: 'stamford-bridge', q: 'Which football club plays at Stamford Bridge?', options: ['Fulham', 'Arsenal', 'West Ham', 'Chelsea'], answer: 'Chelsea', seconds: 20, fact: 'Fulham’s ground, Craven Cottage, is less than two miles away.' },
      { id: 'great-fire', q: 'In what year was the Great Fire of London?', options: ['1066', '1605', '1666', '1766'], answer: '1666', seconds: 25, fact: 'It started in a bakery on Pudding Lane.' },
      { id: 'lifting-bridge', q: 'Which London bridge lifts to let tall ships through?', answer: 'Tower Bridge', seconds: 20, fact: 'It’s often mistaken for London Bridge.' },
      { id: 'st-pauls', q: 'Who designed St Paul’s Cathedral?', options: ['Sir Christopher Wren', 'Inigo Jones', 'Norman Foster', 'John Nash'], answer: 'Sir Christopher Wren', seconds: 30, fact: 'He’s buried there too.' },
      { id: 'tower-birds', q: 'Which birds are said to protect the Tower of London?', options: ['Crows', 'Ravens', 'Swans', 'Magpies'], answer: 'Ravens', seconds: 25, fact: 'Legend says the kingdom falls if they leave.' },
      { id: 'baker-street', q: 'Which fictional detective lived at 221B Baker Street?', answer: 'Sherlock Holmes', seconds: 20, fact: 'The address didn’t exist when the stories were written.' },
      { id: 'monopoly-stations', q: 'Name the four stations on a UK Monopoly board.', answer: ['King’s Cross', 'Marylebone', 'Fenchurch Street', 'Liverpool Street'], seconds: 50, fact: 'All four are real London stations.' },
      { id: 'wobbly-bridge', q: 'Which bridge was nicknamed the “Wobbly Bridge” when it opened?', answer: 'Millennium Bridge', seconds: 30, fact: 'It closed two days after opening in 2000 to be fixed.' },
      { id: 'serpentine', q: 'Which London park has a boating lake called the Serpentine?', options: ['Hyde Park', 'Regent’s Park', 'Victoria Park', 'Richmond Park'], answer: 'Hyde Park', seconds: 25, fact: 'Swimmers race there every Christmas Day.' },
    ],
  },
  {
    id: 'christmas',
    title: 'Christmas',
    tagline: 'We should know something about this, today of all days',
    scene: 'tree',
    questions: [
      { id: 'christmas-number-one', q: 'Who had the UK Christmas number one in 2025?', options: ['Kylie Minogue', 'Wham!', 'Mariah Carey', 'Ed Sheeran'], answer: 'Kylie Minogue', seconds: 30, fact: 'Her song XMAS beat Wham!’s Last Christmas.' },
      { id: 'birthplace', q: 'In which town was Jesus born?', answer: 'Bethlehem', seconds: 20, fact: 'He grew up in Nazareth.' },
      { id: 'twelve-days', q: 'How many gifts are given in total in The Twelve Days of Christmas?', options: ['78', '144', '364', '366'], answer: '364', seconds: 45, fact: 'Counting every repeat. One short of a gift a day all year.' },
      { id: 'kissing-plant', q: 'Which plant do people traditionally kiss under?', answer: 'Mistletoe', seconds: 20, fact: 'It’s a parasite that grows on trees.' },
      { id: 'scrooge', q: 'What is Scrooge’s first name?', answer: 'Ebenezer', seconds: 20, fact: 'It comes from a Hebrew name.' },
      { id: 'three-spirits', q: 'Name the three spirits that visit Scrooge.', answer: ['Past', 'Present', 'Yet to Come'], seconds: 35, fact: 'Jacob Marley comes first, but he’s a ghost of his own.' },
      { id: 'japan-dinner', q: 'Which fast food is a popular Christmas dinner in Japan?', options: ['McDonald’s', 'Pizza Hut', 'Burger King', 'KFC'], answer: 'KFC', seconds: 25, fact: 'It took off after a 1970s advertising campaign.' },
      { id: 'reindeer', q: 'How many reindeer pull Santa’s sleigh, not counting Rudolph?', options: ['6', '8', '10', '12'], answer: '8', seconds: 25, fact: 'They were named in an 1823 poem. Rudolph came in 1939.' },
      { id: 'christmas-island', q: 'In which ocean is Christmas Island?', options: ['Atlantic Ocean', 'Pacific Ocean', 'Indian Ocean', 'Arctic Ocean'], answer: 'Indian Ocean', seconds: 30, fact: 'It’s an Australian territory, named on Christmas Day 1643.' },
      { id: 'st-nicholas', q: 'St Nicholas was a bishop in which modern-day country?', options: ['Greece', 'Finland', 'Italy', 'Turkey'], answer: 'Turkey', seconds: 30, fact: 'He lived in Myra in the 4th century.' },
      { id: 'tom-smith', q: 'Which Christmas dinner item did Tom Smith invent in the 1840s?', answer: 'The Christmas cracker', seconds: 30, fact: 'He was a London sweet maker.' },
      { id: 'flaming-pudding', q: 'What is traditionally poured over a Christmas pudding and set alight?', options: ['Whisky', 'Sherry', 'Brandy', 'Port'], answer: 'Brandy', seconds: 25, fact: 'Warm it first, or it won’t light.' },
    ],
  },
]

export type ChallengeSceneName = 'pins' | 'clues' | 'thinker'

export interface Challenge {
  id: string
  title: string
  tagline: string
  scene: ChallengeSceneName
}

export const skittles: Challenge = { id: 'skittles', title: 'Skittles Challenge', tagline: 'Send up your steadiest hand', scene: 'pins' }
export const clues: Challenge = { id: 'clues', title: 'Claus’s Clues', tagline: 'Follow the trail, solve the clues', scene: 'clues' }

/** Name something in each category that isn't the hidden word */
export const dontThink = {
  id: 'dont-think',
  title: 'Don’t Think Like Me',
  tagline: 'Name one for each category. Say the hidden word and you’re out',
  scene: 'thinker' as const,
  prompts: [
    { category: 'Pizza topping', word: 'Pepperoni' },
    { category: 'Planet', word: 'Mars' },
    { category: 'Ice cream flavour', word: 'Vanilla' },
    { category: 'Board game', word: 'Monopoly' },
    { category: 'Breakfast food', word: 'Toast' },
    { category: 'Dog breed', word: 'Labrador' },
    { category: 'Musical instrument', word: 'Piano' },
    { category: 'Superhero', word: 'Batman' },
    { category: 'Tube line', word: 'Central' },
    { category: 'Colour of the rainbow', word: 'Red' },
    { category: 'Sandwich filling', word: 'Cheese' },
    { category: 'Continent', word: 'Africa' },
    { category: 'Playing card suit', word: 'Hearts' },
    { category: 'Something Santa wears', word: 'Hat' },
    { category: 'Christmas decoration', word: 'Bauble' },
  ],
}
