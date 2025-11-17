/* eslint-disable @typescript-eslint/no-explicit-any */
import { BaseService } from "./base.service";
import { userRepository } from "../repositories/user.repository";
import { hashPassword, comparePassword, validatePasswordStrength } from "../utils/password";
import { generateToken } from "../utils/jwt";
import { AuthenticationError, ValidationError } from "../utils/errors";
import { IUser } from "@/types";
import { changePasswordSchema } from "../validations/user.validator";

class AuthService extends BaseService {
  constructor() {
    super();
  }

  async login(email: string, password: string): Promise<{ user: IUser; token: string }> {
    const user = await userRepository.findByEmail(email);

    if (!user) {
      throw new AuthenticationError("Invalid email or password");
    }

    if (!user.isActive) {
      throw new AuthenticationError("Your account has been deactivated");
    }

    const isPasswordValid = await comparePassword(password, user.password);

    if (!isPasswordValid) {
      throw new AuthenticationError("Invalid email or password");
    }

    const token = generateToken({
      userId: user._id,
      email: user.email,
      role: user.role,
    });

    // Remove password from response
    user.password = undefined as any;

    return { user, token };
  }

  async changePassword(userId: string, passwordData: any): Promise<void> {
    const data = this.validate(changePasswordSchema, passwordData);

    const user = await userRepository.findByIdWithPassword(userId);

    if (!user) {
      throw new AuthenticationError("User not found");
    }

    const isCurrentPasswordValid = await comparePassword(
      data.currentPassword,
      user.password
    );

    if (!isCurrentPasswordValid) {
      throw new ValidationError("Current password is incorrect", [
        {
          path: "currentPassword",
          message: "The current password you entered is incorrect",
        },
      ]);
    }

    const passwordValidation = validatePasswordStrength(data.newPassword);
    if (!passwordValidation.valid) {
      throw new ValidationError(passwordValidation.message || "Invalid password", [
        {
          path: "newPassword",
          message: passwordValidation.message || "Password does not meet requirements",
        },
      ]);
    }

    const hashedPassword = await hashPassword(data.newPassword);
    await userRepository.updatePassword(userId, hashedPassword);
  }
}

export const authService = new AuthService();
