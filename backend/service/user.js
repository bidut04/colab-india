import userModel from '../models/userModels.js';

const createUser = async ({ name, email, password }) => {
  if (!name || !email || !password) {
    throw new Error("All fields (name, email, password) are required");
  }

  try {
    const user = await userModel.create({ name, email, password });
    return user;
  } catch (error) {
    console.error("Error creating user:", error.message);
    throw new Error("Failed to create user");
  }
};

export default createUser;
