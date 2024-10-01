import mongoose, { Schema, model, Document, Types } from "mongoose";
import { PROVIDER_TYPES } from "../enums/providerEnums";
import { DISTRICTS } from "../enums/districtEnums";
import { TASK_STATUS } from "../enums/statusEnums";

export interface ITask extends Document {
  _id: Types.ObjectId;
  name: string;
  address: string;
  assignedTo: PROVIDER_TYPES;
  description: string;
  price: string;
  user: Types.ObjectId;
  district: DISTRICTS;
  status: Types.ObjectId;
  completedAt?: Date;
  isDeleted: boolean;
  taskOrder: number;
  appliers: Types.ObjectId[];
  assignee?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const taskSchema = new Schema<ITask>(
  {
    name: { type: String, required: true },
    address: { type: String, required: true },
    assignedTo: { 
      type: String, 
      enum: Object.values(PROVIDER_TYPES), 
      required: true 
    },
    description: { type: String, required: true },
    price: { type: String, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    district: { 
      type: String, 
      enum: Object.values(DISTRICTS), 
      required: true 
    },
    status: { type: mongoose.Schema.Types.ObjectId, ref: "Status", required: true },
    completedAt: { type: Date },
    isDeleted: { type: Boolean, default: false },
    taskOrder: { type: Number, required: true },
    appliers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    assignee: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

// ✅ Add indexes for better query performance
taskSchema.index({ user: 1 });
taskSchema.index({ status: 1 });

const Task = model<ITask>("Task", taskSchema);

export default Task;
