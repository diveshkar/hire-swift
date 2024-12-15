import React, { useEffect, useState } from "react";
import axios from "axios";
import { TaskService } from "../../service/taskService.ts";
import { AppResponse } from "../../models/Response.ts";
import { useMessagePopup } from "../../contexts/useMessagePopup.tsx.tsx";
import SideBar from "../../resuse/SideBar.tsx";
import { useNavigate } from "react-router-dom";
import { DISTRICTS } from "../../enums/ditrictEnums.ts";
import Select, { components } from 'react-select';
import { FaSquare, FaTimes } from "react-icons/fa";

interface Task {
  _id: string;
  name: string;
  description: string;
  price: string;
  district: string;
  status: string;
  taskOrder: number;
}

interface SelectOption {
  value: DISTRICTS;
  label: string;
}

const ProviderDashBoard: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const { showErrorMessage, showSuccessMessage } = useMessagePopup();
  const navigate = useNavigate();
  const [selectedDistrict, setSelectedDistrict] = useState<SelectOption | null>(null);
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);

  // Convert DISTRICTS enum to options for react-select
  const districtOptions: SelectOption[] = Object.values(DISTRICTS).map(district => ({
    value: district,
    label: district
  }));

  // Handle district change
  const handleDistrictChange = (selectedOption: any) => {
    setSelectedDistrict(selectedOption);
    if (selectedOption) {
      // Filter tasks by selected district
      const filtered = tasks.filter(task => task.district === selectedOption.value);
      setFilteredTasks(filtered);
    } else {
      // If no district selected, show all tasks
      setFilteredTasks(tasks);
    }
  };

  // Reset district filter (clear selected district)
  const resetFilter = () => {
    setSelectedDistrict(null);
    setFilteredTasks(tasks); // Show all tasks
  };

  useEffect(() => {
    // Fetch pending tasks from the API
    const fetchPendingTasks = async () => {
      try {
        const response: AppResponse<any> = await TaskService.getPendingTaskByProviderType();
        if (response.success) {
          showSuccessMessage("Registration successful! Redirecting to dashboard...");
          setTasks(response.data.pendingTask);
          setFilteredTasks(response.data.pendingTask); // Initially show all tasks
        }
      } catch (error) {
        showErrorMessage("Error fetching tasks.");
        console.error("Error fetching tasks:", error);
      }
    };

    fetchPendingTasks();
  }, []);

  // Custom clear indicator for react-select
  const ClearIndicator = (props: any) => {
    const { clearValue } = props;
    return (
      <div className="clear-indicator" onClick={() => clearValue()}>
        <span 
  className="text-red-500 cursor-pointer font-semibold text-xl hover:text-red-700 transform transition duration-200 ease-in-out hover:scale-110"
><FaTimes/></span>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <SideBar />

      <div className="w-[80%] flex overflow-auto space-x-4 p-4 bg-gray-100">
        <div className="p-8 w-full">
          {/* Use flex-col to stack items */}
          <div className="flex flex-col space-y-6">
            {/* Replace heading with dropdown */}
            <div className="flex items-center space-x-4">
              <span className="text-xl font-semibold text-gray-800">By District</span>
              <Select
                value={selectedDistrict}
                onChange={handleDistrictChange}
                options={districtOptions}
                className="w-48" // Adjust the width if needed
                placeholder="Select District"
                components={{ ClearIndicator }}
                isClearable={true} // Allow clearing the selection
              />
            </div>

            {/* Tasks Container */}
            <div className="grid grid-cols-3 gap-6">
              {filteredTasks.map((task) => (
                <div
                  key={task.taskOrder}
                  className="p-4 bg-white border shadow-md rounded-lg h-[200px] flex flex-col justify-between"
                  style={{ width: "300px" }}
                >
                  <h3 className="text-xl font-semibold">{task.name}</h3>
                  <p className="text-sm text-gray-500">
                    District: {task.district}
                  </p>
                  <div className="mt-4 flex justify-end items-center">
                    <span className="bg-green-500 text-white rounded-lg py-2 px-4 text-lg font-semibold hover:bg-green-600 transition">
                      LKR : {task.price}
                    </span>
                  </div>
                  <button
                    className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
                    onClick={() => navigate(`/task/${task._id}`)}
                  >
                    View Task
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProviderDashBoard;
