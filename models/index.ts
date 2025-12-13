/* eslint-disable @typescript-eslint/no-explicit-any */
import mongoose, { Model } from "mongoose";

import { connectDB } from "@/lib/config/database";

import { UserSchema } from "./user.schema";
import { BranchSchema } from "./branch.schema";
import { CategorySchema } from "./category.schema";
import { DressSchema } from "./dress.schema";
import { DiscountSchema } from "./discount.schema";
import { CustomerSchema } from "./customer.schema";
import { RentalSchema } from "./rental.schema";
import { ReviewSchema } from "./review.schema";

import type { IUser } from "@/types/user.type";
import type { IBranch } from "@/types/branch.type";
import type { ICategory } from "@/types/category.type";
import type { IDress } from "@/types/dress.type";
import type { IDiscount } from "@/types/discount.type";
import type { ICustomer } from "@/types/customer.type";
import type { IRental } from "@/types/rental.type";
import type { IReview } from "@/types/review.type";

export interface Models {
  User: Model<IUser>;
  Branch: Model<IBranch>;
  Category: Model<ICategory>;
  Dress: Model<IDress>;
  Discount: Model<IDiscount>;
  Customer: Model<ICustomer>;
  Rental: Model<IRental>;
  Review: Model<IReview>;
}

let models: Models | null = null;

export const initializeModels = async (): Promise<Models> => {
  await connectDB();

  if (models) {
    return models;
  }

  const getOrCreateModel = <T>(name: string, schema: any): Model<T> => {
    // Delete existing model to force recompilation with new schema
    // This ensures schema changes are picked up
    if ((mongoose.models)[name]) {
      delete (mongoose.models)[name];
    }
    return mongoose.model<T>(name, schema);
  };

  models = {
    User: getOrCreateModel<IUser>("User", UserSchema),
    Branch: getOrCreateModel<IBranch>("Branch", BranchSchema),
    Category: getOrCreateModel<ICategory>("Category", CategorySchema),
    Dress: getOrCreateModel<IDress>("Dress", DressSchema),
    Discount: getOrCreateModel<IDiscount>("Discount", DiscountSchema),
    Customer: getOrCreateModel<ICustomer>("Customer", CustomerSchema),
    Rental: getOrCreateModel<IRental>("Rental", RentalSchema),
    Review: getOrCreateModel<IReview>("Review", ReviewSchema),
  };

  return models;
};

// For ESM modules, we have to use top-level await. If this causes issues, 
// you can refactor to export initializeModels and call it lazily per request.
const allModels = await initializeModels();

export const {
  User: UserModel,
  Branch: BranchModel,
  Category: CategoryModel,
  Dress: DressModel,
  Discount: DiscountModel,
  Customer: CustomerModel,
  Rental: RentalModel,
  Review: ReviewModel,
} = allModels;










