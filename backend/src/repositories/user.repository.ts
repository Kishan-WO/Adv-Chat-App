import UserModel, { type UserDocument } from '@/models/user.model.js';

type createUserInput = Pick<UserDocument, 'name' | 'email' | 'password'>;

export const findUserByEmail = async (email: string) => {
  return UserModel.findOne({ email });
};

export const createUser = async (data: createUserInput) => {
  return UserModel.create(data);
};
