import { authService } from '../services/auth.service';
import { userRepository } from '../repositories/user.repository';
import { hashPassword } from '../utils/password';
import { ValidationError } from '../utils/errors';
import { CreateUserInput, ChangePasswordInput } from '../validations/user.validator';
import { createUserSchema, changePasswordSchema } from '../validations/user.validator';

export class AuthController {
  async register(data: unknown) {
    const validatedData = createUserSchema.parse(data) as CreateUserInput;

    // Check if user already exists
    const existingUser = await userRepository.findByEmail(validatedData.email);
    if (existingUser) {
      throw new ValidationError('User with this email already exists');
    }

    // Hash password
    const hashedPassword = await hashPassword(validatedData.password);

    // Create user
    const user = await userRepository.create({
      ...validatedData,
      password: hashedPassword,
    });

    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    return userResponse;
  }

  async changePassword(userId: string, data: unknown) {
    const validatedData = changePasswordSchema.parse(data) as ChangePasswordInput;
    await authService.changePassword(userId, validatedData);
    return { message: 'Password changed successfully' };
  }
}

export const authController = new AuthController();













