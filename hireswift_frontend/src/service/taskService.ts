import axios from "axios";
import { AppResponse } from "../models/Response";
import { Util } from "../utils/util";



export class TaskService {
    public static async PostTask(data: any): Promise<AppResponse<any>> {
        const url = Util.apiUrl("task/add-task");
        return await axios.post<Partial<any>, AppResponse<any>>(url, data);
    }
    public static async getTask(): Promise<AppResponse<any>> {
        const url = Util.apiUrl("task/get-task");
        return await axios.get<Partial<any>, AppResponse<any>>(url);
    }
    public static async getProviderTask(): Promise<AppResponse<any>> {
        const url = Util.apiUrl("task/get-provider-task");
        return await axios.get<Partial<any>, AppResponse<any>>(url);
    }
    public static async getTaskById(taskId:string): Promise<AppResponse<any>> {
        const url = Util.apiUrl(`task/get-task/${taskId}`);
        return await axios.get<Partial<any>, AppResponse<any>>(url);
    }
    public static async getPendingTaskByProviderType(): Promise<AppResponse<any>> {
        const url = Util.apiUrl("task/get-task-by-providerType");
        return await axios.get<Partial<any>, AppResponse<any>>(url);
    }
    public static async deleteTask(taskId:string): Promise<AppResponse<any>> {
        const url = Util.apiUrl("task/delete-task");
        return await axios.post<Partial<any>, AppResponse<any>>(url, {taskId});
    }
    public static async applyTask(taskId:string): Promise<AppResponse<any>> {
        const url = Util.apiUrl("task/applyTask");
        return await axios.post<Partial<any>, AppResponse<any>>(url, {taskId});
    }
    public static async getMessageByTaskIDandApplierId(applierId: string , taskId:string): Promise<AppResponse<any>> {
        const url = Util.apiUrl(`task/message/${taskId}/${applierId}`);
        return await axios.get<Partial<any>, AppResponse<any>>(url);
    }
    public static async sendMessage(receiver: string , message:string,  taskId:string, ): Promise<AppResponse<any>> {
        const url = Util.apiUrl(`task/message/${taskId}`);
        return await axios.post<Partial<any>, AppResponse<any>>(url, { receiver , message});
    }
    public static async approveTask(applierId:string,  taskId:string, price:string ): Promise<AppResponse<any>> {
        const url = Util.apiUrl(`task/approve`);
        return await axios.post<Partial<any>, AppResponse<any>>(url, { taskId, applierId, price});
    }
    public static async completeTask(taskId:string): Promise<AppResponse<any>> {
        const url = Util.apiUrl(`task/complete`);
        return await axios.post<Partial<any>, AppResponse<any>>(url, { taskId});
    }
}  