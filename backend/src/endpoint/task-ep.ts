import { applyTaskDao, approveTaskDao, completeTaskDao, deleteTaskById, getAssignedTaskDao, getMessageByTaskIdAndApplierIdDao, getPendingTaskByProviderTypeDao, sendMessageTaskDao, taskById } from './../dao/task-dao';
import { NextFunction, Request, Response } from 'express';
import { Util } from '../utils/util';
import { getAllTasksByUser, postTask } from '../dao/task-dao';
import { Types } from 'mongoose';

export const addTask = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { name, address, assignedTo, description, price, district } = req.body;
    const user: Types.ObjectId = req.user.userId;
    try {
        const addTask = await postTask({ name, address, assignedTo, description, price, user, district });
        return Util.sendSuccess(res, addTask, "task posted successfully");
    } catch (error) {
        next(error);
    }
};

export const getTasksByUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const userId: Types.ObjectId = req.user.userId;
    try {
        const tasks = await getAllTasksByUser(userId);
        return Util.sendSuccess(res, tasks, "tasks fetched successfully");
    } catch (error) {
        next(error);
    }
};

export const deleteTask = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { taskId } = req.body;
    console.log(taskId);
    try {
        const task = await deleteTaskById(taskId);
        return Util.sendSuccess(res, task, "task deleted successfully");
    } catch (error) {
        next(error);
    }
}

export const getPendingTaskByProviderType = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const userId: Types.ObjectId = req.user.userId;
    try {
        const tasks = await getPendingTaskByProviderTypeDao(userId);
        return Util.sendSuccess(res, tasks, "tasks fetched successfully");
    } catch (error) {
        next(error);
    }
}

export const getTaskById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const taskId = req.params.taskId;
    try {
        const task = await taskById(taskId);
        return Util.sendSuccess(res, task, "task fetched successfully");
    } catch (error) {
        next(error);
    }
}

export const applyTask = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { taskId } = req.body;
    const userId: Types.ObjectId = req.user.userId;
    try {
        const task = await applyTaskDao(taskId, userId);
        return Util.sendSuccess(res, task, "task applied successfully");
    } catch (error) {
        next(error);
    }
}

export const sendMessageTask = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { taskId } = req.params;
    const { message, receiver } = req.body;
    const sender: Types.ObjectId = req.user.userId;
    try {
        const task = await sendMessageTaskDao(taskId, sender, receiver, message);
        return Util.sendSuccess(res, task, "message sent successfully");
    } catch (error) {
        next(error);
    }
}

export const getMessageByTaskIdAndApplierId = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { taskId, applierId } = req.params;
    const sender: Types.ObjectId = req.user.userId;
    try {
        const task = await getMessageByTaskIdAndApplierIdDao(taskId, applierId, sender);
        return Util.sendSuccess(res, task, "message fetched successfully");
    } catch (error) {
        next(error);
    }
}

export const approveTask = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { applierId, taskId, price } = req.body;
    console.log(applierId, taskId, price);
    try {
        const task = await approveTaskDao(taskId, applierId, price);
        return Util.sendSuccess(res, task, "task approved successfully");
    } catch (error) {
        next(error);
    }
}

export const getProviderTask = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const userId: Types.ObjectId = req.user.userId;
    try {
        const tasks = await getAssignedTaskDao(userId);
        return Util.sendSuccess(res, tasks, "tasks fetched successfully");
    } catch (error) {
        next(error);
    }
}

export const completeTask = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { taskId } = req.body;
    try {
        const task = await completeTaskDao(taskId);
        return Util.sendSuccess(res, task, "task completed successfully");
    } catch (error) {
        next(error);
    }
}

