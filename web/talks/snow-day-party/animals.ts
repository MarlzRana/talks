export interface AnimalLook {
  label: string
  fur: string
  shade: string
  /** Lighter patch on the face and tummy */
  patch: string
  ears: 'round' | 'point' | 'long' | 'floppy' | 'tuft' | 'fluffy' | 'eyes' | 'none'
  mouth: 'snout' | 'beak' | 'bill' | 'pig' | 'wide' | 'tusks' | 'bignose'
  extra?: 'antlers' | 'spikes' | 'mane' | 'tail' | 'whiskers' | 'mask' | 'stripes' | 'eyepatch' | 'eyerings'
}

export const ANIMALS = {
  fox: { label: 'Fox', fur: '#f08a3c', shade: '#cf6d25', patch: '#fff4df', ears: 'point', mouth: 'snout' },
  penguin: { label: 'Penguin', fur: '#46589c', shade: '#34437d', patch: '#fff4df', ears: 'none', mouth: 'beak' },
  owl: { label: 'Owl', fur: '#a98bd6', shade: '#8a6cba', patch: '#e9dcfb', ears: 'tuft', mouth: 'beak', extra: 'eyerings' },
  bear: { label: 'Bear', fur: '#a8704a', shade: '#855435', patch: '#e6bd94', ears: 'round', mouth: 'snout' },
  rabbit: { label: 'Rabbit', fur: '#e6e1f2', shade: '#c3bad9', patch: '#ffffff', ears: 'long', mouth: 'snout' },
  hedgehog: { label: 'Hedgehog', fur: '#e2b58a', shade: '#c4946a', patch: '#f6dcc0', ears: 'round', mouth: 'snout', extra: 'spikes' },
  reindeer: { label: 'Reindeer', fur: '#b97c50', shade: '#96603a', patch: '#f0d3b0', ears: 'floppy', mouth: 'snout', extra: 'antlers' },
  robin: { label: 'Robin', fur: '#8d6a55', shade: '#6f5140', patch: '#f0673f', ears: 'none', mouth: 'beak' },
  panda: { label: 'Panda', fur: '#fff4df', shade: '#dccdb4', patch: '#ffffff', ears: 'round', mouth: 'snout', extra: 'eyepatch' },
  cat: { label: 'Cat', fur: '#ffb443', shade: '#de9228', patch: '#fff4df', ears: 'point', mouth: 'snout', extra: 'whiskers' },
  dog: { label: 'Dog', fur: '#e8c08c', shade: '#c99c66', patch: '#fff4df', ears: 'floppy', mouth: 'snout' },
  pig: { label: 'Pig', fur: '#f7a1b5', shade: '#de8098', patch: '#fbc4d0', ears: 'point', mouth: 'pig' },
  duck: { label: 'Duck', fur: '#ffd34f', shade: '#e3b32e', patch: '#ffe48f', ears: 'none', mouth: 'bill' },
  frog: { label: 'Frog', fur: '#6cc36b', shade: '#4fa150', patch: '#c4ecb0', ears: 'eyes', mouth: 'wide' },
  lion: { label: 'Lion', fur: '#f5c15c', shade: '#d9a03a', patch: '#fff0c9', ears: 'round', mouth: 'snout', extra: 'mane' },
  badger: { label: 'Badger', fur: '#8c8fa3', shade: '#6c6f84', patch: '#fff4df', ears: 'round', mouth: 'snout', extra: 'stripes' },
  squirrel: { label: 'Squirrel', fur: '#cf6b3a', shade: '#ab5027', patch: '#fbe3c6', ears: 'tuft', mouth: 'snout', extra: 'tail' },
  walrus: { label: 'Walrus', fur: '#9a7f86', shade: '#7c626a', patch: '#c9afb2', ears: 'none', mouth: 'tusks' },
  raccoon: { label: 'Raccoon', fur: '#a3a9bd', shade: '#80869c', patch: '#f2f3f8', ears: 'point', mouth: 'snout', extra: 'mask' },
  koala: { label: 'Koala', fur: '#a9b4c9', shade: '#8894ad', patch: '#e6ebf4', ears: 'fluffy', mouth: 'bignose' },
} satisfies Record<string, AnimalLook>

export type AnimalName = keyof typeof ANIMALS

export const PLAYER_ANIMALS: AnimalName[] = ['fox', 'penguin', 'owl', 'bear', 'rabbit', 'hedgehog', 'reindeer', 'robin', 'panda', 'cat']

/** Who hides for each age group, easiest first */
export const HIDERS = {
  little: ['cat', 'dog', 'pig', 'duck', 'rabbit', 'frog', 'lion'],
  middle: ['penguin', 'fox', 'bear', 'owl', 'panda', 'reindeer', 'hedgehog'],
  big: ['raccoon', 'koala', 'squirrel', 'badger', 'walrus', 'robin'],
} satisfies Record<string, AnimalName[]>

/** How much of the hider shows at each peek. The last one is always all of it. */
export const PEEKS = {
  little: [0.34, 0.56, 0.78, 1],
  middle: [0.22, 0.4, 0.62, 1],
  big: [0.14, 0.27, 0.44, 1],
}
