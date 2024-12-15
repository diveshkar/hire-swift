export interface Task {
    _id: string;
    name: string;
    description: string;
    assignedTo: string;
    status: string; // Should match Status._id
    taskOrder: number;
  }

export enum ChatStatus {
  sent= 0,
  received = 1,
  read = 2,   
}