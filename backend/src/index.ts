import express, { Application } from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db';
import userRoutes from './routes/user-routes';
import morgan from 'morgan';
import bodyParser from 'body-parser';
import { Helper } from './utils/helper';
import { config } from './config/config';
import * as http from 'http';
import { Server as SocketIO } from 'socket.io';
import Stripe from 'stripe';
import { Types } from 'mongoose';
import taskRoutes from './routes/task-routes';

dotenv.config();
connectDB();
const app: Application = express();
// const stripe = new Stripe(config.STRIPE_SECRET_KEY || '', { apiVersion: '2024-12-18.acacia' });

const server = http.createServer(app);

// Initialize Socket.IO
// const io = new SocketIO(server, {
//   cors: {
//     origin: '*', // Allow all origins (Update for production)
//   },
// });
// export { io, stripe };
app.use(cors());
app.use(express.json());

// Socket.IO connection
// io.on('connection', (socket) => {
//   console.log('A user connected');

//   socket.on('disconnect', () => {
//     console.log('A user disconnected');
//   });
// });

// // Emit order status updates
// export const sendOrderStatus = (orderId:Types.ObjectId, status:string, statusId:Types.ObjectId) => {
//   io.emit('order-updated', {
//     event: 'order-status',
//     orderId: orderId,
//     status: status,
//     statusId: statusId,
//   });
// };
// export const sendUpdateStatus = (statusId:Types.ObjectId, status:string, userId:Types.ObjectId, orderId:Types.ObjectId, updatedAt:Date) => {
//   io.emit('status-updated', {
//     event: 'status-updated',
//     statusId: statusId,
//     userId: userId,
//     orderId: orderId,
//     status: status,
//     updatedAt: updatedAt,
//   });
// };

// Middleware setup
app.use(morgan('dev'));
app.use(bodyParser.json());
app.use('/uploads', express.static('uploads'));

// Route setups
app.use('/auth', userRoutes);
app.use('/api', Helper.verifyToken);
app.use('/api/task', taskRoutes)


// Start the server
const PORT = process.env.PORT || 5001;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
