import mongoose, { Document, Schema, Types } from "mongoose";
// import { MessageStatus } from "../enums/messageStatus";

// Define Interface for TypeScript
export interface IChatMessage extends Document {
  _id: Types.ObjectId;
  taskId: Types.ObjectId;
  sender: Types.ObjectId;
  receiver: Types.ObjectId;
  message: string;
  timestamp: Date;
  // status: MessageStatus;
}

const ChatMessageSchema = new Schema<IChatMessage>({
  taskId: { type: Schema.Types.ObjectId, ref: "Task", required: true },
  sender: { type: Schema.Types.ObjectId, ref: "User", required: true },
  receiver: { type: Schema.Types.ObjectId, ref: "User", required: true },
  message: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  // status: { type: String, enum: Object.values(MessageStatus), required: true, default: MessageStatus.SENT }, // Ensures status is a number
});


// Export Mongoose Model
export default mongoose.model<IChatMessage>("ChatMessage", ChatMessageSchema);

