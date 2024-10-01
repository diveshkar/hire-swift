import mongoose, { Schema, model, Document, Types } from 'mongoose';
import { TASK_STATUS } from '../enums/statusEnums';

export interface IStatus extends Document {
  _id: Types.ObjectId;
  status: TASK_STATUS;
  statusOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const statusSchema = new Schema<IStatus>(
  {
    status: { 
      type: String, 
      enum: Object.values(TASK_STATUS), 
      required: true 
    },
    statusOrder: { 
      type: Number, 
      required: true 
    },
  },
  { timestamps: true }
);

const Status = model<IStatus>('Status', statusSchema);

export default Status;
