import React, { useState } from "react";
import { TaskService } from "../../service/taskService.ts";
import { PROVIDER_TYPES } from "../../enums/providerEnums.ts";
import { DISTRICTS } from "../../enums/ditrictEnums.ts";
import { useMessagePopup } from "../../contexts/useMessagePopup.tsx.tsx";
import SideBar from "../../resuse/SideBar.tsx";

function PostTask() {
  const { showErrorMessage, showSuccessMessage } = useMessagePopup();
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    assignedTo: "",
    description: "",
    price: "",
    district: "",
  });

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    // e.preventDefault();
    try {
      const response = await TaskService.PostTask(formData);
      if (response.success) {
        showSuccessMessage("Task posted successfully!");
      } else {
        showErrorMessage("Failed to post task.");
      }
    } catch (error) {
      showErrorMessage("An error occurred while posting the task.");
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}

      <SideBar />
      {/* Main Content */}
      <div className="w-[80%] bg-gray-100 flex items-center justify-center p-4">
        <div className="bg-white shadow-lg rounded-2xl p-6 w-full max-w-lg">
          <h1 className="text-3xl font-bold text-center text-gray-800 mb-6">
            Post Task
          </h1>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Task Name
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full mt-1 px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                District
              </label>
              <select
                name="district"
                value={formData.district}
                onChange={handleChange}
                className="w-full mt-1 px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="">Select District</option>
                {Object.values(DISTRICTS).map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Task Address
              </label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                className="w-full mt-1 px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Assigned To
              </label>
              <select
                name="assignedTo"
                value={formData.assignedTo}
                onChange={handleChange}
                className="w-full mt-1 px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="">Select Provider</option>
                {Object.values(PROVIDER_TYPES).map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Task Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="w-full mt-1 px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Task Price
              </label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                className="w-full mt-1 px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full bg-blue-500 text-white rounded-lg py-3 font-semibold hover:bg-blue-600 transition"
            >
              Submit Task
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default PostTask;
