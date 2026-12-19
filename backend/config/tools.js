// Frontend ke ALL_TOOLS wali ids se match honi chahiye
export const ALLOWED_TOOLS = ['kettle', 'induction', 'microwave', 'sandwich-maker', 'toaster']

// Gemini ko samjhane ke liye ki har tool kya kar sakta hai
export const TOOL_DESCRIPTIONS = {
  kettle: 'electric kettle (can only boil water; no frying or sauteing; food can be soaked or cooked in the boiling water)',
  induction: 'induction cooktop with one pan (can boil, saute, fry and toast)',
  microwave: 'microwave oven (can heat, steam and cook in a microwave-safe bowl)',
  'sandwich-maker': 'sandwich maker (can toast filled sandwiches)',
  toaster: 'pop-up toaster (can only toast bread slices)',
}