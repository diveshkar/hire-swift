import { Helper } from "../utils/helper";
import { PROVIDER_TYPES } from "../enums/providerEnums";
import { config } from "../config/config";
import { Types } from "mongoose";
import { TASK_STATUS } from "../enums/statusEnums";
import User, { IUser } from "../schema/User";
import ChatMessage from "../schema/ChatMessage";
import Status from "../schema/Status";
import Task from "../schema/Task";
// import { MessageStatus } from "../enums/messageStatus";

interface ITaskInput {
  name?: string;
  address?: string;
  assignedTo?: PROVIDER_TYPES;
  description?:string;
  price?:string;
  district?: string;
  user?: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

export const postTask = async (taskData: ITaskInput) => {
  try {
    const PendingStatusId = await Status.findOne({ status: TASK_STATUS.PENDING });

    if (!PendingStatusId) {
      throw new Error("Pending status not found");
    }
    const totalPendingTasks = await Task.countDocuments({ status: PendingStatusId._id });
    await Task.updateMany(
      { status: PendingStatusId._id },
      { $inc: { taskOrder: 1 } }
    );
    const newTask = new Task({
      name: taskData.name,
      address: taskData.address,
      assignedTo: taskData.assignedTo,
      description: taskData.description,
      price: taskData.price,
      user: taskData.user,
      district: taskData.district,
      status: PendingStatusId._id,
      taskOrder: 1, 
    });
    await newTask.save();
    return { newTask };
  } catch (error) {
    throw error;
  }
};


export const getAllTasksByUser = async (userId: Types.ObjectId) => {
  try {
    const tasks = await Task.find({ user: userId });
    const status = await Status.find();
    return { tasks: tasks , status: status };
  } catch (error) {
    throw error;
  }
};

export const deleteTaskById = async (taskId: Types.ObjectId) => {
  try {
    const task = await Task.findByIdAndDelete(taskId);
    return { task };
  } catch (error) {
    throw error;
  }
};

export const getPendingTaskByProviderTypeDao = async (userId:Types.ObjectId) => {
  try {
    const user = await User.findById(userId);
    const status = await Status.findOne({ status:TASK_STATUS.PENDING });
    const pendingTask = await Task.find({ assignedTo: user?.providerType, status: status?._id });
    return { pendingTask: pendingTask };
  } catch (error) {
    throw error;
  }
}

export const taskById = async (taskId: string) => {
  const getTaskId = new Types.ObjectId(taskId);
  try {
    const task = await Task.findById(getTaskId).populate([{ path: 'status' },{ path: 'user', select: '-password' },{ path: 'appliers', select: '-password' }]);
    return { task };
  } catch (error) {
    throw error;
  }
}

export const applyTaskDao = async (taskId: string, userId: Types.ObjectId) => {
  try {
    const {task} = await taskById(taskId);

    if (!task) {
      throw new Error("Task not found");
    }

    // Convert ObjectIds to strings for comparison
    if (task.appliers.some((applier) => applier.toString() === userId.toString())) {
      throw new Error("You have already applied for this task");
    }

    task.appliers.push(userId);
    const updateTask = await task.save();

    return { task: updateTask };
  } catch (error) {
    throw error;
  }
};

export const sendMessageTaskDao = async (taskId: string, sender: Types.ObjectId, receiver:Types.ObjectId, message: string) => {
  try {
    const task = await Task.findById(taskId);
    if (!task) {
      throw new Error("Task not found");
    }

    const newMessage = new ChatMessage({
      taskId: new Types.ObjectId(taskId),
      sender: sender,
      receiver: receiver,
      message: message,
      timestamp: new Date()
    });

    await newMessage.save();

    return { message: newMessage };
  } catch (error) {
    throw error;
  }
};

export const getMessageByTaskIdAndApplierIdDao = async (taskId: string, receiver: string, sender:Types.ObjectId) => {
  try {
    const task = await Task.findById(new Types.ObjectId(taskId));
    if (!task) {
      throw new Error("Task not found");
    }
    const messages = await ChatMessage.find({
      taskId: new Types.ObjectId(taskId),
      $or: [
        { sender: sender, receiver: new Types.ObjectId(receiver) }, // Task owner sent messages
        { sender: new Types.ObjectId(receiver), receiver: sender }, // Applier sent messages
      ],
    }).sort({ timestamp: 1 });
    return { messages: messages };
  } catch (error) {
    throw error;
  }
};

export const approveTaskDao = async (taskId: string, applierId: string, price: string) => {
  try {
    // Fetch task and populate the status field
    const task = await Task.findById(new Types.ObjectId(taskId)).populate('status');
    
    if (!task) {
      throw new Error("Task not found");
    }

    // Check if the task is already assigned to someone
    if (task.assignee) {
      throw new Error("Task is already assigned to an applier");
    }

    // Find the applier by ID
    const applier: IUser | null = await User.findById(new Types.ObjectId(applierId));
    if (!applier) {
      throw new Error("Applier not found");
    }

    // Find the 'IN_PROGRESS' status to transition the task
    const inProgressStatus = await Status.findOne({ status: TASK_STATUS.IN_PROGRESS });
    if (!inProgressStatus) {
      throw new Error("In Progress status not found");
    }

    // Update the task's price, assignee, and status
    task.price = price;
    task.assignee = applier._id;
    task.status = inProgressStatus._id;

    // Save the updated task
    const updatedTask = await task.save();
    
    return updatedTask;
  } catch (error) {
    // Capture any errors and rethrow them with a custom message
    throw new Error(`Error approving task: ${error}`);
  }
};

export const getAssignedTaskDao = async (userId: Types.ObjectId) => {
  try {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error("User not found");
    }
    const assignedTasks = await Task.find({ assignee: userId });
    const statusExcludePending = await Status.find({ status: { $ne: TASK_STATUS.PENDING } });
    if (!assignedTasks) {
      throw new Error("No assigned tasks found");
    }
    return { assignedTasks: assignedTasks,  status: statusExcludePending };
  } catch (error) {
    throw error;
  }
};

export const completeTaskDao = async (taskId: string) => {
  try {
    const task = await Task.findById(new Types.ObjectId(taskId));
    if (!task) {
      throw new Error("Task not found");
    }
    const completedStatus = await Status.findOne({ status: TASK_STATUS.COMPLETED });
    if (!completedStatus) {
      throw new Error("Completed status not found");
    }
    task.status = completedStatus._id;
    const updatedTask = await task.save();
    return { task: updatedTask };
  } catch (error) {
    throw error;
  }
}