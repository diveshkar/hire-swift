import { NextFunction, Request, Response } from 'express';
import { createUser, generateRandomQuestions, login, userDetails } from '../dao/user-dao';
import { Util } from '../utils/util';

// Create new user
export const registerUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { name, address, phone, email, password, role, providerType, eligible } = req.body;

    try {
        const credentialDetails = await createUser({ name, address, phone, email, password, role, providerType, eligible });
        return Util.sendSuccess(res, credentialDetails, "user registered successfully");
    } catch (error) {
        next(error);
    }
};
export const loginUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { email, password } = req.body;
    try {
        const credentialDetails = await login({  email, password });
        return Util.sendSuccess(res, credentialDetails, "user login successfully");
    } catch (error) {
        next(error);
    }
};
export const userDetail = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const userId = req.user.userId;
    try {
        const credentialDetails = await userDetails(userId);
        return Util.sendSuccess(res, credentialDetails, "user login successfully");
    } catch (error) {
        next(error);
    }
};

export const generateQuestions = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    console.log(req.body);
    const { providerType } = req.body;
    try {
        if (!providerType) {
            return Util.sendError(res, 'Provider required');
        }
        const questions = await generateRandomQuestions(providerType);
        return Util.sendSuccess(res, questions, "random questions generated successfully");
    } catch (error) {
        next(error);
    }
};


