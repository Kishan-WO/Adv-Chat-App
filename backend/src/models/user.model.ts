import mongoose, { type Document, Schema } from 'mongoose';

import { compareValue, hashValue } from '@/utils/bcrypt.util.js';

export interface UserDocument extends Document {
  name: string;
  email: string;
  password: string;
  avatar?: string | null;
  createdAt: Date;
  updatedAt: Date;

  comparePassword(value: string): Promise<boolean>;
}

const userSchema = new Schema<UserDocument>(
  {
    name: { type: String, required: true },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
    },
    avatar: { type: String, default: null },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret: Partial<UserDocument>) => {
        delete ret.password;
        return ret;
      },
    },
  },
);

userSchema.pre('save', async function () {
  if (this.password && this.isModified('password')) {
    this.password = await hashValue(this.password);
  }
});

userSchema.methods.comparePassword = async function (
  this: UserDocument,
  val: string,
) {
  if (!this.password) {
    throw new Error('Password not set');
  }
  return compareValue(val, this.password);
};

const UserModel = mongoose.model<UserDocument>('User', userSchema);
export default UserModel;
