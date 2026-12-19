import mongoose from 'mongoose'

const ingredientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    qty: { type: String, required: true, trim: true, maxlength: 100 },
  },
  { _id: false }
)

const photoSchema = new mongoose.Schema(
  {
    url: String,
    thumbUrl: String,
    alt: String,
    photographerName: String,
    photographerUrl: String,
  },
  { _id: false }
)

const recipeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    ingredients: { type: [ingredientSchema], default: [] },
    steps: { type: [String], default: [] },
    toolsUsed: { type: [String], default: [] },
    timeMinutes: { type: Number, required: true, min: 0, max: 600 },
    costRupees: { type: Number, required: true, min: 0, max: 10000 },
    isVeg: { type: Boolean, required: true },
    tip: { type: String, default: '', maxlength: 300 },
    photo: { type: photoSchema, default: null },
    language: { type: String, enum: ['en', 'hi'], default: 'en' },
    cookedCount: { type: Number, default: 0, min: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
    },
  }
)

const Recipe = mongoose.model('Recipe', recipeSchema)

export default Recipe