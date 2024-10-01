import { Router } from 'express';
import { Util } from '../utils/util';
import { addTask, applyTask, approveTask, completeTask, deleteTask, getMessageByTaskIdAndApplierId, getPendingTaskByProviderType, getProviderTask, getTaskById, getTasksByUser, sendMessageTask } from '../endpoint/task-ep';

const router = Router();

router.post('/add-task', Util.withErrorHandling(addTask));
router.get('/get-task', Util.withErrorHandling(getTasksByUser));
router.post('/delete-task', Util.withErrorHandling(deleteTask));
router.get('/get-task-by-providerType', Util.withErrorHandling(getPendingTaskByProviderType));
router.get('/get-task/:taskId', Util.withErrorHandling(getTaskById));
router.post('/applyTask', Util.withErrorHandling(applyTask));
router.post('/message/:taskId', Util.withErrorHandling(sendMessageTask));
router.get('/message/:taskId/:applierId', Util.withErrorHandling(getMessageByTaskIdAndApplierId));
router.post('/approve', Util.withErrorHandling(approveTask));
router.get('/get-provider-task', Util.withErrorHandling(getProviderTask));
router.post('/complete', Util.withErrorHandling(completeTask));

export default router;
