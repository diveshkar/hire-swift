import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Task } from "../../models/Task.ts";
import { TaskService } from "../../service/taskService.ts";
import { AppResponse } from "../../models/Response.ts";
import { CommonContext } from "../../contexts/commonContext.tsx";
import { Spinner } from "../../resuse/spinner.tsx";
import { useMessagePopup } from "../../contexts/useMessagePopup.tsx.tsx";
import SideBar from "../../resuse/SideBar.tsx";
import { FaPaypal, FaStripe, FaTrash } from "react-icons/fa";
import { TASK_STATUS } from "../../enums/StatusEnums.ts";
import { Status } from "../../models/Status.ts";

function ViewTask() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [statuses, setStatuses] = useState<Status[]>([]);
  const { setSpinnerOpen, spinnerOpen } = useContext(CommonContext);
  const { showErrorMessage, showSuccessMessage } = useMessagePopup();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        setSpinnerOpen(true);
        const response: AppResponse<any> = await TaskService.getTask();
        if (response.success) {
          showSuccessMessage("Task fetched successfully");
          setTasks(response.data.tasks);
          setStatuses(response.data.status);
        } else {
          showErrorMessage("Failed to fetch questions.");
        }
      } catch (error) {
        console.error("Error fetching tasks:", error);
      } finally {
        setSpinnerOpen(false);
      }
    };

    fetchTasks();
  }, []);

  const deleteTask = async (taskId: string) => {
    try {
      setSpinnerOpen(true);
      const response: AppResponse<any> = await TaskService.deleteTask(taskId);
      if (response.success) {
        showSuccessMessage("Task deleted successfully");
        setTasks(tasks.filter(task => task._id !== taskId));
      } else {
        showErrorMessage("Failed to delete task.");
      }
    } catch (error) {
      console.error("Error deleting task:", error);
    } finally {
      setSpinnerOpen(false);
    }
  };

  // Sort statuses by statusOrder
  const sortedStatuses = [...statuses].sort((a, b) => a.statusOrder - b.statusOrder);

  // Group tasks by status ID and sort tasks by taskOrder within each group
  const groupedTasks = sortedStatuses.reduce((acc, status) => {
    acc[status._id] = tasks
      .filter((task) => task.status === status._id)
      .sort((a, b) => a.taskOrder - b.taskOrder);
    return acc;
  }, {} as Record<string, Task[]>);

  console.log(groupedTasks);

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <SideBar />
      <div className="w-[80%] flex overflow-auto space-x-4 p-4 bg-gray-100">
        {spinnerOpen ? (
          <div className="flex ml-[600px] justify-center items-center h-screen">
                  <Spinner />
            </div>
        ) : (
          sortedStatuses.map((status) => (
            <div key={status.statusOrder} className="flex-1 min-w-[250px]">             
             <h2 className="text-lg font-semibold bg-gray-200 p-3 rounded-lg text-center">
                {status.status}
              </h2>
              <div className="space-y-4 p-2">
                {groupedTasks[status._id]?.length ? (
                  groupedTasks[status._id].map((task) => (
                    <div
                      key={task.taskOrder}
                      className="p-4 bg-white shadow-md rounded-lg flex justify-between items-center cursor-pointer" onClick={() => navigate(`/viewTask/${task._id}`)}
                    >
                      <div>
                        <h3 className="font-bold text-lg">{task.name}</h3>
                        <p className="text-sm text-gray-600">{task.description}</p>
                        <p className="text-sm font-medium text-blue-600 mt-2">
                          Assigned To: {task.assignedTo}
                        </p>
                      </div>
                      {status.status === TASK_STATUS.PENDING && (
                        <button
                          onClick={() => deleteTask(task._id)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <FaTrash />
                        </button>
                      )}
                      {status.status === TASK_STATUS.COMPLETED && (
                        <button
                          onClick={(e) => {e.stopPropagation(); deleteTask(task._id)}}
                          className="text-blue-500 hover:text-blue-700 text-5xl"
                          title="Pay with Stripe"
                        >
                          <FaStripe />
                        </button>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-gray-400 text-center text-sm">No tasks</p>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default ViewTask;