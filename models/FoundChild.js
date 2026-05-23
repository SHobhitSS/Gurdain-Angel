import mongoose from 'mongoose';

const foundChildSchema = new mongoose.Schema({
  angelId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  image: {
    type: String,
    required: true,
  },
  imageDescriptor: {
    type: [Number], // Face descriptor for matching
  },
  location: {
    latitude: {
      type: Number,
      required: true,
    },
    longitude: {
      type: Number,
      required: true,
    },
    address: String,
  },
  additionalInfo: {
    type: String,
  },
  matchedWith: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MissingChild',
  },
  matchConfidence: {
    type: Number,
  },
  reportedAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.FoundChild || mongoose.model('FoundChild', foundChildSchema);

