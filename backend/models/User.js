import mongoose from 'mongoose'

const expirySchema = new mongoose.Schema(
  {
    item: { type: String, required: true, trim: true, lowercase: true, maxlength: 40 },
    expiresOn: { type: String, required: true }, // "YYYY-MM-DD"
  },
  { _id: false }
)

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false,
    },
    pantry: {
      type: [String],
      default: [],
    },
    expiries: {
      type: [expirySchema],
      default: [],
    },
    tools: {
      type: [String],
      default: [],
    },
    isVeg: {
      type: Boolean,
      default: false,
    },
    avgOrderCost: {
      type: Number,
      default: 200,
      min: 50,
      max: 2000,
    },
    recipeLanguage: {
      type: String,
      enum: ['en', 'hi'],
      default: 'en',
    },
    // User kis room mein hai (ek time pe ek hi room)
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      default: null,
    },
  },
  { timestamps: true }
)

const User = mongoose.model('User', userSchema)

export default User