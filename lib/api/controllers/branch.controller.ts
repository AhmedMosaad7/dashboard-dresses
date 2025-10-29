import { branchService } from '../services/branch.service';
import { createBranchSchema, updateBranchSchema, CreateBranchInput, UpdateBranchInput } from '../validations/branch.validator';

export class BranchController {
  async create(data: unknown) {
    const validatedData = createBranchSchema.parse(data) as CreateBranchInput;
    return await branchService.create(validatedData);
  }

  async findById(id: string) {
    return await branchService.findById(id);
  }

  async findAll(search?: string, skip?: number, limit?: number, branchIds?: string[] | null) {
    return await branchService.findAll(search, skip, limit, branchIds);
  }

  async update(id: string, data: unknown) {
    const validatedData = updateBranchSchema.parse(data) as UpdateBranchInput;
    return await branchService.update(id, validatedData);
  }

  async delete(id: string) {
    await branchService.delete(id);
    return { message: 'Branch deleted successfully' };
  }
}

export const branchController = new BranchController();

