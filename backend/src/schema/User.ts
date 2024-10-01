import mongoose, { Schema, model, Document, Types } from 'mongoose';
import { PROVIDER_TYPES } from '../enums/providerEnums';
import { ROLE_TYPES } from '../enums/role';

export interface IUser extends Document {
  _id: Types.ObjectId;
  name: string;
  address: string;
  phone: string;
  email: string;
  password: string;
  role: ROLE_TYPES; // Limit role to specific values
  providerType?: PROVIDER_TYPES; // Ensure providerType matches PROVIDER_TYPES keys
  eligible: boolean;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    address: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ROLE_TYPES, required: true, default: ROLE_TYPES.USER },
    providerType: { 
        type: String, 
        enum: Object.values(PROVIDER_TYPES) as Array<string>, // Validate against PROVIDER_TYPES values
        required: function (this: IUser) {
          return this.role === ROLE_TYPES.PROVIDER; // Only required for providers
        },
    },
    eligible: { type: Boolean, default: false },
    active: { type: Boolean, default: true },  // Make sure the user is active by default
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt fields
  }
);

const User = model<IUser>('User', userSchema);

export default User;
