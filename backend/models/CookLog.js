import mongoose from 'mongoose'

// Har "I made this" ka ek record: kisne, kya, kab, kitne ka
const cookLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    recipe: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Recipe',
      required: true,
    },
    costRupees: { type: Number, required: true, min: 0 },
    cookedAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
)

// "Is user ke is mahine ke records" wali query fast chalegi
cookLogSchema.index({ user: 1, cookedAt: -1 })

const CookLog = mongoose.model('CookLog', cookLogSchema)

export default CookLog