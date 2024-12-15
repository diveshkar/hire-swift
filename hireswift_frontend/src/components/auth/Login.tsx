import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTokenContext } from "../../contexts/TokenContext";
import { useMessagePopup } from "../../contexts/useMessagePopup.tsx";
import { AppResponse } from "../../models/Response.ts";
import { AuthService } from "../../service/authService.ts";
import { Util } from "../../utils/util.ts";
import { ROLE_TYPES } from "../../enums/roleEnums.ts";


const Login: React.FC = () => {
  const navigate = useNavigate();
  const { setToken } = useTokenContext();
  const { showErrorMessage } = useMessagePopup();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response:AppResponse<any> = await AuthService.Login(formData);
      if (response.success) {
        console.log("User logged in successfully");
        console.log(response.data.token);
        Util.setToken(response.data.token);
        setToken(response.data.token);
        if(ROLE_TYPES.USER === Util.getRole()){
          navigate("/viewTask");
        }
        else if(ROLE_TYPES.PROVIDER === Util.getRole()){
          navigate("/provider-dashboard");
        }
      } else {
        showErrorMessage(response.message || "Login failed");
      }
    } catch (error) {
      console.log("Error logging in", error);
      showErrorMessage("An error occurred. Please try again.");
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Left side with background image */}
      <div
        className="w-1/2 bg-cover bg-center"
        style={{ backgroundImage: `url('/Hiring-Chairs-scaled.jpeg')` }}
      ></div>

      {/* Right side with login form */}
      <div className="w-1/2 flex justify-center items-center bg-gray-100 p-6">
        <div className="w-full max-w-md bg-white shadow-lg rounded-2xl p-6">
          <h2 className="text-2xl font-bold text-gray-800 text-center mb-6">
            Login
          </h2>
          <form className="space-y-4" onSubmit={handleLogin}>
            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-600 mb-1"
              >
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring focus:ring-blue-300"
                required
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-600 mb-1"
              >
                Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring focus:ring-blue-300"
                required
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full bg-blue-500 text-white rounded-lg py-2 text-lg font-semibold hover:bg-blue-600 transition"
            >
              Login
            </button>
          </form>
          <div className="mt-5 mx-[70px] flex items-center space-x-4">
            <span className="text-sm font-medium text-gray-600">
              Are You New User?
            </span>
            <button
              className="bg-blue-500 text-white rounded-lg py-2 px-4 text-lg font-semibold hover:bg-blue-600 transition"
              onClick={() => navigate("register")}
            >
              Sign Up
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
