import mongoose from 'mongoose';

const missingChildSchema = new mongoose.Schema({
  parentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  childName: {
    type: String,
    required: true,
  },
  age: {
    type: Number,
    required: true,
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other'],
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  image: {
    type: String,
    required: true,
  },
  imageDescriptor: {
    type: [Number], // Face descriptor for matching
  },
  lastSeenLocation: {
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
  alertRadius: {
    type: Number,
    default: 10, // Default 10km radius
  },
  status: {
    type: String,
    enum: ['missing', 'found', 'closed'],
    default: 'missing',
  },
  reportedAt: {
    type: Date,
    default: Date.now,
  },
  foundAt: {
    type: Date,
  },
});

export default mongoose.models.MissingChild || mongoose.model('MissingChild', missingChildSchema);

