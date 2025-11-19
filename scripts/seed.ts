/**
 * Database Seeding Script
 *
 * This script seeds the database with initial data including:
 * - Super Admin user
 * - Sample branches
 * - Sample categories
 *
 * Usage: npx tsx scripts/seed.ts
 */

import path from 'path';
import { config as loadEnv } from 'dotenv';

loadEnv({
  path: path.resolve(process.cwd(), '.env.local'),
  override: true,
});
loadEnv();

import mongoose, { Model } from 'mongoose';
import { connectDB, disconnectDB } from '../lib/config/database';
import { hashPassword } from '../lib/api/utils/password';
import { ROLES } from '../lib/constants';
import { UserSchema } from '@/models/user.schema';
import { BranchSchema } from '@/models/branch.schema';
import { CategorySchema } from '@/models/category.schema';
import type { IBranch } from '@/types/branch.type';
import type { IUser } from '@/types/user.type';
import type { ICategory } from '@/types/category.type';

const getOrCreateModel = <T>(name: string, schema: mongoose.Schema<T>): Model<T> => {
  return (mongoose.models[name] as Model<T>) || mongoose.model<T>(name, schema);
};

async function seed() {
  try {
    console.log('🌱 Starting database seeding...');
    await connectDB();

    const UserModel = getOrCreateModel<IUser>('User', UserSchema);
    const BranchModel = getOrCreateModel<IBranch>('Branch', BranchSchema);
    const CategoryModel = getOrCreateModel<ICategory>('Category', CategorySchema);


    // Create Super Admin
    const existingSuperAdmin = await UserModel.findOne({ email: 'admin@example.com' });
    
    if (!existingSuperAdmin) {
      const hashedPassword = await hashPassword('admin123');
      await UserModel.create({
        email: 'admin@example.com',
        password: hashedPassword,
        name: 'Super Admin',
        role: ROLES.SUPER_ADMIN,
        assignedBranches: [],
        isActive: true,
      });
      console.log('✅ Super Admin created (email: admin@example.com, password: admin123)');
    } else {
      console.log('⏭️  Super Admin already exists');
    }

    // Create sample branches
    const branchNames = ['Main Branch', 'Downtown Branch', 'Mall Branch'];
    const createdBranches: IBranch[] = [];

    for (const name of branchNames) {
      const existing = await BranchModel.findOne({ name });
      if (!existing) {
        const branch: IBranch = await BranchModel.create({
          name,
          address: `${name} Address, City, Country`,
          phone: `+123456789${createdBranches.length}`,
          isActive: true,
        });
        createdBranches.push(branch);
        console.log(`✅ Branch created: ${name}`);
      } else {
        createdBranches.push(existing);
        console.log(`⏭️  Branch already exists: ${name}`);
      }
    }

    // Create Branch Admin
    const existingBranchAdmin = await UserModel.findOne({ email: 'branchadmin@example.com' });
    
    if (!existingBranchAdmin && createdBranches.length > 0) {
      const hashedPassword = await hashPassword('admin123');
      await UserModel.create({
        email: 'branchadmin@example.com',
        password: hashedPassword,
        name: 'Branch Admin',
        role: ROLES.BRANCH_ADMIN,
        assignedBranches: [createdBranches[0]._id],
        isActive: true,
      });
      console.log('✅ Branch Admin created (email: branchadmin@example.com, password: admin123)');
      console.log(`   Assigned to: ${createdBranches[0].name}`);
    } else {
      console.log('⏭️  Branch Admin already exists');
    }

    // Create sample categories
    const categoryNames = [
      { name: 'Evening Gowns', description: 'Elegant evening and formal wear' },
      { name: 'Wedding Dresses', description: 'Bridal and wedding party dresses' },
      { name: 'Cocktail Dresses', description: 'Semi-formal and cocktail attire' },
      { name: 'Casual Dresses', description: 'Everyday and casual wear' },
    ];

    for (const cat of categoryNames) {
      const existing = await CategoryModel.findOne({ name: cat.name });
      if (!existing) {
        await CategoryModel.create(cat);
        console.log(`✅ Category created: ${cat.name}`);
      } else {
        console.log(`⏭️  Category already exists: ${cat.name}`);
      }
    }

    console.log('\n🎉 Database seeding completed successfully!');
    console.log('\n📝 Login credentials:');
    console.log('   Super Admin:');
    console.log('     Email: admin@example.com');
    console.log('     Password: admin123');
    console.log('   Branch Admin:');
    console.log('     Email: branchadmin@example.com');
    console.log('     Password: admin123');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  } finally {
    await disconnectDB();
  }
}

seed();












