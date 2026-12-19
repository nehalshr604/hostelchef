// Phase 5 mein yeh sab backend API se aayega

export const user = {
  name: 'Nehal',
}

export const pantry = ['maggi', 'eggs', 'bread', 'onion', 'butter', 'cheese slices', 'poha', 'peanut butter', 'milk']

export const tools = ['kettle', 'induction']


export const mostUsedIngredients = ['eggs', 'onion', 'bread', 'maggi', 'butter', 'milk']
export const generatedRecipes = [
  {
    id: 'g1',
    title: 'Kettle Masala Maggi with Egg',
    timeMinutes: 10,
    costRupees: 30,
    isVeg: false,
    toolsUsed: ['kettle'],
    ingredients: [
      { name: 'Maggi noodles', qty: '1 packet' },
      { name: 'Egg', qty: '1' },
      { name: 'Onion, finely chopped', qty: '1 small' },
      { name: 'Butter', qty: '1 tsp' },
    ],
    steps: [
      'Pour 1½ cups of water and the chopped onion into the kettle and bring to a boil.',
      'Add the noodles and tastemaker, then let them soak for 2 minutes with the lid closed.',
      'Switch the kettle off, crack the egg into the hot noodles and stir well.',
      'Cover for 2–3 minutes so the egg sets, then stir in the butter.',
    ],
    tip: 'Use a steel bowl with a lid to keep it warm while the egg sets.',
  },
  {
    id: 'g2',
    title: 'Induction Bread Upma',
    timeMinutes: 15,
    costRupees: 25,
    isVeg: true,
    toolsUsed: ['induction'],
    ingredients: [
      { name: 'Bread slices', qty: '4' },
      { name: 'Onion, chopped', qty: '1 small' },
      { name: 'Butter', qty: '1 tbsp' },
      { name: 'Salt and chilli powder', qty: 'to taste' },
    ],
    steps: [
      'Cut the bread into small cubes.',
      'Melt the butter in a pan on the induction and cook the onion until soft.',
      'Add salt and chilli powder, then the bread cubes.',
      'Toss for 3–4 minutes until the bread is lightly crisp.',
    ],
    tip: 'Day-old bread works best because it holds its shape.',
  },
  {
    id: 'g3',
    title: 'Cheesy Egg Bread Toast',
    timeMinutes: 8,
    costRupees: 35,
    isVeg: false,
    toolsUsed: ['induction'],
    ingredients: [
      { name: 'Bread slices', qty: '2' },
      { name: 'Egg', qty: '1' },
      { name: 'Cheese slice', qty: '1' },
      { name: 'Butter', qty: '1 tsp' },
    ],
    steps: [
      'Beat the egg with a pinch of salt.',
      'Dip one bread slice in the egg and toast it in butter on the induction.',
      'Place the cheese slice on top and cover with the second slice.',
      'Toast both sides until golden and the cheese melts.',
    ],
    tip: 'Keep the flame low so the cheese melts before the bread burns.',
  },
]
// Saved recipes = generated recipes + kuch extra info (kitni baar banaya, photo)
export const savedRecipes = [
  { ...generatedRecipes[0], id: 's1', cookedCount: 4, image: '/images/maggi.jpg' },
  { ...generatedRecipes[1], id: 's2', cookedCount: 2 },
  { ...generatedRecipes[2], id: 's3', cookedCount: 5 },
]