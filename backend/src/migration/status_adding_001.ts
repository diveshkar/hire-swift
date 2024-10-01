import mongoose from 'mongoose';
import { TASK_STATUS } from '../enums/statusEnums';
import { config } from '../config/config';
import Status from '../schema/Status';

const statuses = [
  { status: TASK_STATUS.PENDING, statusOrder: 1 },
  { status: TASK_STATUS.IN_PROGRESS, statusOrder: 2 },
  { status: TASK_STATUS.COMPLETED, statusOrder: 3 },
  { status: TASK_STATUS.CLOSED, statusOrder: 4 },
];

export const insertStatuses = async () => {
  try {
    await mongoose.connect(config.DB_URI);

    await Status.insertMany(statuses);
    console.log('Statuses inserted successfully');
  } catch (error) {
    console.error('Error inserting statuses:', error);
  } finally {
    await mongoose.disconnect();
  }
};

export default insertStatuses;