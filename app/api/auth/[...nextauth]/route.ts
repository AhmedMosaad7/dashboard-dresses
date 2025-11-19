import NextAuth, { AuthOptions, Session, User as NextAuthUser } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';

import { userRepository } from '@/lib/api/repositories/user.repository';
import { comparePassword } from '@/lib/api/utils/password';

declare module 'next-auth' {
  interface IUser extends NextAuthUser {
    id: string;
    role: string;
    assignedBranches: string[];
  }

  interface Session {
    user: {
      id: string;
      email: string;
      name: string;
      role: string;
      assignedBranches: string[];
    };
  }
}

export const authOptions: AuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email and password are required');
        }

    

        const user = await userRepository.findByEmail(credentials.email);

        if (!user) {
          throw new Error('Invalid email or password');
        }

        if (!user.isActive) {
          throw new Error('Your account has been deactivated');
        }

        const isPasswordValid = await comparePassword(credentials.password, user.password);

        if (!isPasswordValid) {
          throw new Error('Invalid email or password');
        }

        return {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          role: user.role,
          assignedBranches: user.assignedBranches.map((id) => id.toString()),
        };
      },
    }),
  ],
  session: {
    strategy: 'jwt',
    maxAge: 7 * 24 * 60 * 60, // 7 days
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user && typeof user === 'object' && 'id' in user && 'role' in user && 'assignedBranches' in user) {
        token.id = user.id;
        token.role = user.role;
        token.assignedBranches = user.assignedBranches;
      }
      return token;
    },
    async session({ session, token }): Promise<Session> {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.user.assignedBranches = token.assignedBranches as string[];
      }
      return session;
    },
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  secret: process.env.NEXT_PUBLIC_NEXTAUTH_SECRET || 'default-secret-change-in-production',
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };













