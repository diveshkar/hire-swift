import React, { useContext, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import SideBar from "../../resuse/SideBar.tsx";
import ChatBox from "../provider/ChatBox.tsx";
import { AppResponse } from "../../models/Response.ts";
import { TaskService } from "../../service/taskService.ts";
import { useMessagePopup } from "../../contexts/useMessagePopup.tsx.tsx";
import { CommonContext } from "../../contexts/commonContext.tsx";
import { FaArrowLeft } from "react-icons/fa";
import { TASK_STATUS } from "../../enums/StatusEnums.ts";

interface Task {
  _id: string;
  name: string;
  description: string;
  price: string;
  district: string;
  status: {
    _id: string;
    status: string;
  };
  taskOrder: number;
  assignedTo: string;
  user: {
    _id: string;
    name: string;
    email: string;
    phone: string;
  };
appliers:string[]
}

const TaskDetail: React.FC = () => {
  const { taskId } = useParams();
  const [task, setTask] = useState<Task | null>(null);
  const [isApplied, setIsApplied] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { showSuccessMessage, showErrorMessage, showInfoMessage } = useMessagePopup();
  const { setSpinnerOpen } = useContext(CommonContext);
  const userId = localStorage.getItem("userId");

  useEffect(() => {
    const fetchTaskDetails = async () => {
      try {
        if (!taskId) return;
        const response: AppResponse<any> = await TaskService.getTaskById(taskId);
        if (response.success) {
          showSuccessMessage("Task fetched successfully");
          console.log(response.data.task)
          setTask(response.data.task);
          setIsApplied(response.data.task.appliers.some((assignee: any) => assignee._id === userId));
        }
      } catch (error) {
        console.error("Error fetching task details:", error);
      } finally {
        setLoading(false);
      }
    };
  
    fetchTaskDetails();
  }, [taskId]);

  const handleApplyForTask = async (taskId: string) => {
    try {
      setSpinnerOpen(true);
      const response: AppResponse<any> = await TaskService.applyTask(taskId);
      if (response.success) {
        console.log(response.data)
        showSuccessMessage("You have successfully applied for this task!");
        setTask(response.data.task)
        setIsApplied(response.data.task.appliers.some((assignee: string) => assignee === userId));
      } else {
        showInfoMessage("already applied for this task!");
      }
    } catch (error) {
      console.error("Error deleting task:", error);
    } finally {
      setSpinnerOpen(false);
    }
  };

  if (loading)
    return <p className="text-center mt-10">Loading task details...</p>;
  if (!task)
    return <p className="text-center mt-10 text-red-500">Task not found!</p>;

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <SideBar />

      {/* Main Content (80%) */}
      <div className="w-[80%] flex">
        {/* Task Details (40%) */}
        <div className="w-1/2 p-6 bg-white shadow-lg rounded-lg">
          <div className="flex items-center mb-4">
            <FaArrowLeft
              className="cursor-pointer text-xl mr-2"
              onClick={() => navigate("/provider-dashboard")}
            />
            <h2 className="text-2xl font-bold">{task.name}</h2>
          </div>
          <p className="text-gray-600">{task.description}</p>
          <p className="mt-3">
            <strong>Price:</strong> ${task.price}
          </p>
          <p className="mt-1">
            <strong>District:</strong> {task.district}
          </p>
          <p className="mt-1">
            <strong>Status:</strong> {task.status?.status || "N/A"}
          </p>

          {/* Task Owner */}
          <div className="mt-5 border-t pt-4">
            <h3 className="text-lg font-semibold">Posted By:</h3>
            <p>
              <strong>Name:</strong> {task.user.name}
            </p>
            <p>
              <strong>Email:</strong> {task.user.email}
            </p>
            <p>
              <strong>Phone:</strong> {task.user.phone}
            </p>
          </div>

          {/* Apply Button */}
          {task.status?.status === TASK_STATUS.PENDING && (
            <button
              onClick={() => handleApplyForTask(task._id)}
              className="mt-6 px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600"
            >
              Apply for Task
            </button>
          )}
        </div>

        {/* Chat Section (40%) */}
        <div className="w-1/2 p-6 bg-gray-100">
          <ChatBox taskId={task._id} userId={task.user._id} isApplied={isApplied} />
        </div>
      </div>
    </div>
  );
};

export default TaskDetail;