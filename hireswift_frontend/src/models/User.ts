import { ROLE_TYPES } from "../enums/roleEnums";

export interface IUser {
    userId: string;
    userRole?: ROLE_TYPES;
}