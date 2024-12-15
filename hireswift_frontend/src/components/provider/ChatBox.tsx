import React, { useState, useEffect } from "react";
import axios from "axios";
import { AppResponse } from "../../models/Response.ts";
import { useMessagePopup } from "../../contexts/useMessagePopup.tsx";
import { TaskService } from "../../service/taskService.ts";

interface ChatMessage {
  receiver: string;
  message: string;
  timestamp: string;
}

interface ChatBoxProps {
  taskId: string;
  userId: string;
  isApplied: boolean;
}

const ChatBox: React.FC<ChatBoxProps> = ({ taskId, userId, isApplied }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [message, setMessage] = useState("");
  const { showInfoMessage } = useMessagePopup();
  console.log(isApplied)

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const response: AppResponse<any> = await TaskService.getMessageByTaskIDandApplierId(userId, taskId);
        if (response.success) {
          setMessages(response.data.messages); // ✅ Corrected this line
        } else {
          showInfoMessage("No messages found.");
          console.error("Failed to fetch chat messages.");
        }
      } catch (error) {
        console.error("Error fetching chat messages:", error);
      }
    };

    fetchMessages();
  }, [taskId, userId]); // ✅ Added userId as a dependency

  const sendMessage = async () => {
    if (!message.trim()) return;
    if(!isApplied){
      showInfoMessage("Please apply for this task to send message");
      return;
    }
    if(taskId)
    try {
      const newMessage = {
        receiver: userId, // ✅ Replace this with the actual task owner's ID
        message,
        timestamp: new Date().toISOString(),
      };

      const response: AppResponse<any> = await TaskService.sendMessage(userId, message, taskId);
      if (!response.success) {
        throw new Error(response.message || "Failed to send message");
      }
      setMessages((prev) => [...prev, newMessage]); // ✅ Append message correctly
      setMessage("");
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white p-4 rounded-lg shadow-lg">
      <h2 className="text-lg font-semibold mb-4">Chat with Task Owner</h2>
      <div className="flex-grow overflow-y-auto border p-2 h-80">
        {messages.length === 0 ? (
          <p className="text-center text-gray-500">Start the conversation by sending the first message!</p>
        ) : (
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.receiver === userId ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`p-3 rounded-lg flex gap-2 ${
                    msg.receiver === userId ? "bg-blue-500 text-white": "bg-gray-200 text-black"
                  } max-w-[80%] relative`}
                >
                  <p>{msg.message}</p>
                  <p className="text-xs text-gray-500">{new Date(msg.timestamp).toLocaleTimeString()}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="mt-4 flex">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type your message..."
          className="w-full p-2 border rounded-md"
        />
        <button onClick={sendMessage} className="ml-2 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600">
          Send
        </button>
      </div>
    </div>
  );
};

export default ChatBox;