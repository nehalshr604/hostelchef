import mongoose from 'mongoose'

const roomSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 40 },
    // Invite code, jaise "K7XM2P". unique = do rooms ka same code nahi ho sakta
    code: { type: String, required: true, unique: true, uppercase: true },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
)

const Room = mongoose.model('Room', roomSchema)

export default Room