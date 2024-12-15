import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTokenContext } from "../../contexts/TokenContext";
import { useMessagePopup } from "../../contexts/useMessagePopup.tsx";
import { ROLE_TYPES } from "../../enums/roleEnums.ts";
import { AppResponse } from "../../models/Response.ts";
import { AuthService } from "../../service/authService.ts";
import { Util } from "../../utils/util.ts";
import { PROVIDER_TYPES } from "../../enums/providerEnums.ts";


const Register: React.FC = () => {
  const navigate = useNavigate();
  const { setToken } = useTokenContext();
  const { showErrorMessage } = useMessagePopup();	
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    phone: "",
    email: "",
    password: "",
    role: "user",
    providerType: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({...prev, [name]: value}));
  };

  const handleInputs = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.role === "provider" && (!formData.providerType || formData.providerType.trim() === "")) {
      showErrorMessage("Provider type is required for providers.");
      return;
    }
    console.log("Form Submitted", formData);
    if (formData.role === ROLE_TYPES.USER) {
      try {
        const response: AppResponse<any> = await AuthService.Register(formData);
        if (response.success) {
          console.log("User registered successfully");
          setToken(response.data.token);
          Util.setToken(response.data.token);
          navigate("/viewTask");
        } else {
          console.log("Error registering user", response.message);
        }
      } catch (error) {
        console.log("Error registering user", error);
      }
    } else if (formData.role === ROLE_TYPES.PROVIDER) {
      navigate("/provider-eligible", { state: formData });
    }
    // Submit logic here (e.g., API call)
  };

  return (
    <div className="flex min-h-screen">
      {/* Left side with background image */}
      <div
        className="w-1/2 bg-cover bg-center"
        style={{ backgroundImage: `url('/Hiring-Chairs-scaled.jpeg')` }}
      ></div>

      {/* Right side with registration form */}
      <div className="w-1/2 flex justify-center items-center bg-gray-100 p-6">
        <div className="w-full max-w-md bg-white shadow-lg rounded-2xl p-6">
          <h2 className="text-2xl font-bold text-gray-800 text-center mb-6">
            Register
          </h2>
          <form className="space-y-4">
            {/* Name */}
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-gray-600 mb-1"
              >
                Full Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring focus:ring-blue-300"
                required
              />
            </div>

            {/* Address */}
            <div>
              <label
                htmlFor="address"
                className="block text-sm font-medium text-gray-600 mb-1"
              >
                Address
              </label>
              <input
                type="text"
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring focus:ring-blue-300"
                required
              />
            </div>

            {/* Phone */}
            <div>
              <label
                htmlFor="phone"
                className="block text-sm font-medium text-gray-600 mb-1"
              >
                Phone
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring focus:ring-blue-300"
                required
              />
            </div>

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

            {/* Role */}
            <div>
              <label
                htmlFor="role"
                className="block text-sm font-medium text-gray-600 mb-1"
              >
                Role
              </label>
              <select
                id="role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring focus:ring-blue-300"
              >
                <option value="user">User</option>
                <option value="provider">Provider</option>
              </select>
            </div>

            {/* Provider Type */}
            {formData.role === "provider" && (
              <div>
                <label
                  htmlFor="providerType"
                  className="block text-sm font-medium text-gray-600 mb-1"
                >
                  Provider Type
                </label>
                <select
                  id="providerType"
                  name="providerType"
                  value={formData.providerType}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring focus:ring-blue-300"
                  required={formData.role === "provider"}
                >                   
                 <option value="">No Option Selected</option>
                  {Object.values(PROVIDER_TYPES).map((type) => (
                    <option key={type} value={type}>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full bg-blue-500 text-white rounded-lg py-2 text-lg font-semibold hover:bg-blue-600 transition"
              onClick={handleInputs}
            >
              {formData.role === "user" ? "Register" : "Next"}
            </button>
            <p className="mt-6 text-center text-gray-600 hover:text-blue-600 transition cursor-pointer" onClick={()=> navigate('/')}>i already have an account</p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
