import React, { useContext, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  FaArrowLeft,
  FaEnvelope,
  FaMoneyBillWave,
  FaMapMarkerAlt,
  FaUser,
  FaPhoneAlt,
  FaCheck,
  FaTimes,
  FaPaperPlane,
} from "react-icons/fa";
import SideBar from "../../resuse/SideBar.tsx";
import Swal from "sweetalert2";
import { AppResponse } from "../../models/Response.ts";
import { TaskService } from "../../service/taskService.ts";
import { useMessagePopup } from "../../contexts/useMessagePopup.tsx";
import { CommonContext } from "../../contexts/commonContext.tsx";
import { ChatStatus } from "../../models/Task.ts";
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
  appliers: {
    _id: string;
    name: string;
    email: string;
    phone: string;
    profileImage?: string;
  }[];
  assignee?: string | null;
}

interface Applier {
  _id: string;
  name: string;
  email: string;
  phone: string;
  profileImage?: string;
}

interface Chat {
  id: string;
  name: string;
}

const UserTaskDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { showSuccessMessage, showErrorMessage, showInfoMessage } = useMessagePopup();
  const { setSpinnerOpen } = useContext(CommonContext);

  const [openChats, setOpenChats] = useState<Chat[]>([]);
  const [chatMessages, setChatMessages] = useState<{
    [key: string]: { message: string , isSender: boolean}[];
  }>({});
  const [chatInputs, setChatInputs] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    const fetchTaskDetails = async () => {
      try {
        if (!id) return;
        const response: AppResponse<any> = await TaskService.getTaskById(id);
        if (response.success) {
          showSuccessMessage("Task fetched successfully");
          setTask(response.data.task);
        }
      } catch (error) {
        console.error("Error fetching task details:", error);
        showErrorMessage("Failed to fetch task details");
      } finally {
        setLoading(false);
      }
    };

    fetchTaskDetails();
  }, [id]);

  const openChatBox = async (applier: { _id: string; name: string }) => {
    try {
      if (!task) return; // Ensure task exists
      if (task.assignee && task.assignee !== applier._id) {
        // If there is an assignee, only allow chat with the assignee
        showInfoMessage("You can only chat with the assigned applier.");
        return;
      }
      
      const response: AppResponse<any> = await TaskService.getMessageByTaskIDandApplierId(applier._id, task._id);
      
      if (response.success) {
        showSuccessMessage("Messages loaded successfully");
        setChatMessages((prev) => ({
          ...prev,
          [applier._id]: response.data.messages.map((msg:any)=>{
            return { message: msg.message, isSender:msg.sender === applier._id }
          }), // Store chat messages
        }));
      }
    } catch (error) {
      console.error("Error fetching messages:", error);
      showErrorMessage("Failed to load chat messages");
    }
  
    if (!openChats.some((chat) => chat.id === applier._id)) {
      setOpenChats((prev) => [...prev, { id: applier._id, name: applier.name }]);
    }
  };

  const closeChatBox = (chatId: string) => {
    setOpenChats((prev) => prev.filter((chat) => chat.id !== chatId));
  };

  const sendMessage = async (receiver: string, message: string) => {
    if (!message.trim() || !task?._id) return; // Prevent empty messages
  
    try {
      // Optimistically update the UI before sending to the backend
      setChatMessages((prev) => ({
        ...prev,
        [receiver]: [...(prev[receiver] || []), { message, isSender: false }],
      }));
  
      // Send message to backend
      const response: AppResponse<any> = await TaskService.sendMessage(receiver, message, task._id);
  
      if (!response.success) {
        throw new Error(response.message || "Failed to send message");
      }
  
      // Clear input field after successful send
      setChatInputs((prev) => ({ ...prev, [receiver]: "" }));
  
    } catch (error) {
      console.error("Error sending message:", error);
      showErrorMessage("Failed to send message");
    }
  };

  const handleApprove = async(task:Task, applier:Applier)=>{
    try {
      if (task.assignee) {
        showInfoMessage("Task already assigned to someone else");
        return
      } // Ensure task exists
      setSpinnerOpen(true);
      const { value: price } = await Swal.fire({
        title: `Assign Task to ${applier.name}?`,
        input: "text",
        inputLabel: "Change price (optional)",
        inputValue: task.price,
        showCancelButton: true,
        inputValidator: (value) => {
          if (!value) return "Please enter a price!";
        },
      });      
      console.log(price)
      const response: AppResponse<any> = await TaskService.approveTask(applier._id,task._id,price);
      if (response.success) {
        showSuccessMessage("Task approved successfully");
        console.log(response.data)
        setTask((prev) => {
          if (!prev) return null; // or return a default task object with some valid values
          return {
            ...prev,
            status: { _id: response.data.status, status: TASK_STATUS.IN_PROGRESS },
            assignee: applier._id,
            price: price ?? prev.price,
          };
        });
      }
    } catch (error) {
      console.error("Error approving task:", error);
      showErrorMessage("Failed to approve task");
    } finally {
      setSpinnerOpen(false);
    }
  }
  

  if (loading)
    return <p className="text-center mt-10 text-lg">Loading task details...</p>;
  if (!task)
    return <p className="text-center mt-10 text-red-500">Task not found!</p>;

  return (
    <div className="min-h-screen flex bg-gradient-to-r from-blue-50 to-blue-100">
      {/* Sidebar */}
      <SideBar />

      {/* Main Content */}
      <div className="w-[80%] flex gap-6 p-6">
        {/* Task Details */}
        <div className="w-1/2 bg-white shadow-md rounded-xl p-6 border">
          <div className="flex items-center mb-4">
            <FaArrowLeft
              className="cursor-pointer text-2xl mr-3 text-gray-700 hover:text-blue-500 transition-all"
              onClick={() => navigate("/viewTask")}
            />
            <h2 className="text-3xl font-bold text-gray-800">{task.name}</h2>
          </div>

          <p className="text-gray-700 mb-4 text-lg">{task.description}</p>

          <div className="text-lg space-y-2">
            <p className="text-gray-900 font-semibold flex items-center">
              <FaMoneyBillWave className="text-green-500 mr-2" />
              Price: LKR {task.price}
            </p>
            <p className="text-gray-700 flex items-center">
              <FaMapMarkerAlt className="text-red-500 mr-2" />
              District: {task.district}
            </p>
            <p className="text-blue-600 font-medium flex items-center">
              <FaUser className="mr-2" />
              Status: {task.status.status}
            </p>
          </div>
        </div>

        {/* Appliers List */}
        <div className="w-1/2 bg-white shadow-md rounded-xl p-6 border">
          <h3 className="text-2xl font-bold mb-4 text-gray-800">Appliers</h3>

          <div className="max-h-[350px] overflow-y-auto space-y-4">
            {task.appliers.length > 0 ? (
              task.appliers.map((applier) => (
                <div
                  key={applier._id}
                  className="p-4 bg-gray-50 rounded-lg shadow-sm flex items-center space-x-4 hover:bg-gray-100 transition-all"
                >
                  <img
                    src={
                      applier.profileImage || "https://via.placeholder.com/50"
                    }
                    alt={applier.name}
                    className="w-14 h-14 rounded-full border-2 border-gray-300 shadow-sm"
                  />

                  <div className="flex-1">
                    <h4 className="font-semibold text-lg text-gray-800 flex items-center">
                      <FaUser className="mr-2 text-blue-500" />
                      {applier.name}
                    </h4>
                    <p className="text-sm text-gray-600 flex items-center">
                      <FaEnvelope className="mr-2 text-gray-500" />
                      {applier.email}
                    </p>
                    <p className="text-sm text-gray-600 flex items-center">
                      <FaPhoneAlt className="mr-2 text-gray-500" />
                      {applier.phone}
                    </p>
                  </div>
                  {/* <button className="bg-green-500 text-white px-4 py-2 rounded-lg shadow-md hover:bg-green-600 transition-all flex items-center" onClick={() => handleApprove(task, applier)}>
                    <FaCheck className="mr-2" /> Approve
                  </button> */}
                  {/* Conditionally show the approve button or the text based on the assignee */}
                  {!task.assignee ? (
                      <button
                        className="bg-green-500 text-white px-4 py-2 rounded-lg shadow-md hover:bg-green-600 transition-all flex items-center"
                        onClick={() => handleApprove(task, applier)}
                      >
                        <FaCheck className="mr-2" /> Approve
                      </button>
                    ) : task.assignee === applier._id ? (
                      <p className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg shadow-md">
                        Assignee
                      </p>
                    ) : null}
                  <button
                    className="bg-blue-500 text-white px-4 py-2 rounded-lg shadow-md hover:bg-blue-600 transition-all flex items-center"
                    onClick={() => openChatBox(applier)}
                  >
                    <FaEnvelope className="mr-2" /> Message
                  </button>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center">No appliers yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* Chat Boxes */}
      {/* Chat Boxes */}
<div className="fixed bottom-5 right-5 flex gap-4">
  {openChats.map((chat, index) => (
    <div
      key={chat.id}
      className="w-[350px] h-[400px] bg-white shadow-lg rounded-lg border flex flex-col bottom-0"
      style={{ right: `${index * 280}px` }}
    >
      {/* Chat Header */}
      <div className="flex justify-between items-center bg-blue-600 text-white p-3 rounded-t-lg">
        <h4 className="text-lg font-semibold">{chat.name}</h4>
        <FaTimes className="cursor-pointer" onClick={() => closeChatBox(chat.id)} />
      </div>

      {/* Messages */}
      <div className="flex-1 p-3 space-y-2 overflow-y-auto max-h-[500px] overflow-x-hidden">
        {chatMessages[chat.id]?.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.isSender ? "justify-start" : "justify-end"}`}
          >
            <div
              className={`p-3 rounded-lg flex gap-2 ${
                msg.isSender ? "bg-gray-200 text-black" : "bg-blue-500 text-white"
              } max-w-[80%] relative`}
              style={{
                maxWidth: "70%", // ✅ Limits width, prevents full expansion
                wordWrap: "break-word",
                overflowWrap: "break-word",
                whiteSpace: "pre-wrap", // ✅ Allows natural height growth
                display: "inline-block", // ✅ Ensures it doesn't take full width
              }}
            >
              <p className="break-words">{msg.message}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Input Box */}
      <div className="p-3 border-t flex gap-2">
        <input
          type="text"
          className="flex-1 p-2 border rounded-lg"
          placeholder="Type a message..."
          value={chatInputs[chat.id] || ""}
          onChange={(e) =>
            setChatInputs((prev) => ({
              ...prev,
              [chat.id]: e.target.value,
            }))
          }
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              sendMessage(chat.id, chatInputs[chat.id]);
            }
          }}
        />
        <button
          className="bg-blue-500 text-white px-4 py-2 rounded-lg shadow-md hover:bg-blue-600 transition-all"
          onClick={() => sendMessage(chat.id, chatInputs[chat.id])}
        >
          <FaPaperPlane />
        </button>
      </div>
    </div>
  ))}
</div>

    </div>
  );
};

export default UserTaskDetails;
