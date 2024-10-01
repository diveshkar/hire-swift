import e from "express";
import User from "../schema/User";
import { Helper } from "../utils/helper";
import { Types } from "mongoose";
import { PROVIDER_TYPES } from "../enums/providerEnums";
import axios from "axios";
import { config } from "../config/config";
import { ROLE_TYPES } from "../enums/role";
import { CohereClientV2 } from "cohere-ai";

const cohere = new CohereClientV2({
  token: config.COHERE_API_KEY,
});
interface IUserInput {
  name?: string;
  email?: string;
  password: string;
  phone?: string;
  address?: string;
  role?: ROLE_TYPES; 
  providerType?: PROVIDER_TYPES; 
  eligible?: boolean;
  active?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export const createUser = async (userData: IUserInput) => {
  try {
    const existingUser = await User.findOne({ email: userData.email });

    if (existingUser) {
      throw new Error("User with this email already exists");
    }
    if(userData.role === ROLE_TYPES.PROVIDER && !userData.eligible){
      throw new Error("Provider must be eligible for registration");
    }
    const hashedPassword = await Helper.hashPassword(userData.password);
    const newUser = new User({
      name: userData.name,
      address: userData.address,
      phone: userData.phone,
      email: userData.email,
      password: hashedPassword,
      role: userData.role,
      providerType:
        userData.role === ROLE_TYPES.PROVIDER
          ? userData.providerType
          : undefined,
      eligible: userData.role === ROLE_TYPES.PROVIDER ? userData.eligible : undefined,
      active: false, 
    });
    await newUser.save();
    const token = Helper.generateToken(newUser._id, newUser.role);
    return { token: token };
  } catch (error) {
    throw error;
  }
};
export const login = async (userData: IUserInput) => {
  try {
    const existingUser = await User.findOne({ email: userData.email });
    if (!existingUser) {
      throw new Error("User not found");
    }
    const isPasswordValid = await Helper.comparePassword(
      userData.password,
      existingUser.password
    );
    if (!isPasswordValid) {
      throw new Error("Invalid password");
    }
    const token = Helper.generateToken(existingUser._id, existingUser.role);
    return { token: token };
  } catch (error) {
    throw error;
  }
};
export const userDetails = async (userId: Types.ObjectId) => {
  try {
    const existingUser = await User.findById(userId).select("-password");
    if (!existingUser) {
      throw new Error("User not found");
    }
    return existingUser;
  } catch (error) {
    throw error;
  }
};

export const generateRandomQuestions = async (providerType: PROVIDER_TYPES) => {
  try {
    const prompt = `Generate 5 multiple-choice questions (MCQs) for a provider test related to ${providerType}. Each question should have 4 options (A, B, C, D) and the correct answer. Format the output like: 
      1. [Question] 
         A) [Option 1] 
         B) [Option 2] 
         C) [Option 3] 
         D) [Option 4]
         Correct answer: [Option X].`;
    const response = await cohere.chat({
      model: "command-r-plus",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    });
    const questionsText = response?.message?.content?.[0]?.text ?? "";
    const questionsArray = questionsText.split(/\d+\.\s/).filter((q) => q.trim() !== "");
    if (questionsArray[0] && !questionsArray[0].includes('?')) {
      questionsArray.shift();
    }
    const questionsObjectArray = questionsArray.map((question, index) => {
      const [questionText, ...optionsAndAnswer] = question.split("\n").filter((line) => line.trim() !== "");
      const options = optionsAndAnswer.slice(0, 4);
      const correctAnswer = optionsAndAnswer[4] || "Not provided";
      return {
        [`q${index + 1}`]: {
          question: questionText.trim(),
          options: options.map((option) => option.trim()),
          correctAnswer: correctAnswer.trim(),
        },
      };
    });
    return questionsObjectArray;
  } catch (error) {
    console.error("Error generating questions:", error);
    throw new Error("Failed to generate questions");
  }
};
