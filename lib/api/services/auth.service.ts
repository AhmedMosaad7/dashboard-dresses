import { userRepository } from '../repositories/user.repository';
import { hashPassword, comparePassword, validatePasswordStrength } from '../utils/password';
import { generateToken } from '../utils/jwt';
import { AuthenticationError, ValidationError } from '../utils/errors';
import { IUser, ChangePasswordDTO } from '@/types';

export class AuthService {
  async login(email: string, password: string): Promise<{ user: IUser; token: string }> {
    const user = await userRepository.findByEmail(email);

    if (!user) {
      throw new AuthenticationError('Invalid email or password');
    }

    if (!user.isActive) {
      throw new AuthenticationError('Your account has been deactivated');
    }

    const isPasswordValid = await comparePassword(password, user.password);

    if (!isPasswordValid) {
      throw new AuthenticationError('Invalid email or password');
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

  async changePassword(userId: string, data: ChangePasswordDTO): Promise<void> {
    const user = await userRepository.findByIdWithPassword(userId);

    if (!user) {
      throw new AuthenticationError('User not found');
    }

    const isCurrentPasswordValid = await comparePassword(data.currentPassword, user.password);

    if (!isCurrentPasswordValid) {
      throw new ValidationError('Current password is incorrect');
    }

    const passwordValidation = validatePasswordStrength(data.newPassword);
    if (!passwordValidation.valid) {
      throw new ValidationError(passwordValidation.message || 'Invalid password');
    }

    const hashedPassword = await hashPassword(data.newPassword);
    await userRepository.updatePassword(userId, hashedPassword);
  }
}

export const authService = new AuthService();

