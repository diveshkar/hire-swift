import React, { useContext, useEffect, useState } from "react";
import SideBar from "../../resuse/SideBar";
import { Spinner } from "../../resuse/spinner";
import { CommonContext } from "../../contexts/commonContext";
import { useNavigate } from "react-router-dom";
import { useMessagePopup } from "../../contexts/useMessagePopup.tsx";
import { AppResponse } from "../../models/Response";
import { TaskService } from "../../service/taskService";
import { Status } from "../../models/Status";
import { Task } from "../../models/Task.ts";
import Swal from "sweetalert2";
import { TASK_STATUS } from "../../enums/StatusEnums.ts";

function ProviderTask() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [statuses, setStatuses] = useState<Status[]>([]);
  const { setSpinnerOpen, spinnerOpen } = useContext(CommonContext);
  const { showErrorMessage, showSuccessMessage } = useMessagePopup();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        setSpinnerOpen(true);
        const response: AppResponse<any> = await TaskService.getProviderTask();
        if (response.success) {
          console.log(response.data);
          showSuccessMessage("Task fetched successfully");
          setTasks(response.data.assignedTasks);
          setStatuses(response.data.status);
        } else {
          showErrorMessage("Failed to fetch Tasks.");
        }
      } catch (error) {
        console.error("Error fetching tasks:", error);
      } finally {
        setSpinnerOpen(false);
      }
    };

    fetchTasks();
  }, []);
  const sortedStatuses = [...statuses].sort(
    (a, b) => a.statusOrder - b.statusOrder
  );
  // Group tasks by status ID and sort tasks by taskOrder within each group
  const groupedTasks = sortedStatuses.reduce((acc, status) => {
    acc[status._id] = tasks
      .filter((task) => task.status === status._id)
      .sort((a, b) => a.taskOrder - b.taskOrder);
    return acc;
  }, {} as Record<string, Task[]>);

  const completeTaskConfirmation = async (taskId: string, taskName: string) => {
    Swal.fire({
      title: "Are you sure?",
      html: `You want to complete this <b>${taskName}</b> task?`, // Using HTML for bold text
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes",
      cancelButtonText: "No",
    }).then((result) => {
      if (result.isConfirmed) {
        handleCompleteTaskImplementation(taskId);
      }
    });
  };
  const handleCompleteTaskImplementation = async (taskId: string) => {
    try {
      setSpinnerOpen(true);
      const response: AppResponse<any> = await TaskService.completeTask(taskId);
      if (response.success) {
        showSuccessMessage("Task completed successfully");
        setTasks((prevTasks) =>
          prevTasks.filter((task) => task._id === taskId ? task.status = TASK_STATUS.COMPLETED : task.status)
        );
      } else {
        showErrorMessage("Failed to complete task.");
      }
    } catch (error) {
      console.error("Error completing task:", error);
    } finally {
      setSpinnerOpen(false);
    }
  };
  // const handleCompleteTaskImplementation = async (taskId: string) => {
  //   try {
  //     setSpinnerOpen(true);
  //     const response: AppResponse<any> = await TaskService.completeTask(taskId);

  //     if (response.success) {
  //       showSuccessMessage("Task completed successfully");

  //       // ✅ Correct way to update task status
  //       setTasks((prevTasks) =>
  //         prevTasks.map((task) =>
  //           task._id === taskId
  //             ? { ...task, status: TASK_STATUS.COMPLETED }
  //             : task
  //         )
  //       );
  //     } else {
  //       showErrorMessage("Failed to complete task.");
  //     }
  //   } catch (error) {
  //     console.error("Error completing task:", error);
  //     showErrorMessage("An error occurred while completing the task.");
  //   } finally {
  //     setSpinnerOpen(false);
  //   }
  // };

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
                      className="p-4 bg-white shadow-md rounded-lg flex justify-between items-center cursor-pointer"
                      onClick={() => navigate(`/task/${task._id}`)}
                    >
                      {/* Task Details */}
                      <div className="flex-1">
                        <h3 className="font-bold text-lg">{task.name}</h3>
                        <p className="text-sm text-gray-600">
                          {task.description}
                        </p>
                      </div>

                      {/* Complete Button */}
                      {status.status === TASK_STATUS.IN_PROGRESS && (
                        <button
                          className="bg-blue-500 text-white px-4 py-2 rounded-lg shadow-md hover:bg-blue-600 transition-all"
                          onClick={(e) => {
                            e.stopPropagation();
                            completeTaskConfirmation(task._id, task.name);
                          }}
                        >
                          complete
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

export default ProviderTask;
