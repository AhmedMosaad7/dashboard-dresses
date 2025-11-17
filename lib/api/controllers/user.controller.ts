import { NextRequest } from "next/server";
import { BaseController } from "./base.controller";
import { userService } from "../services/user.service";

class UserController extends BaseController {
  private userService = userService;

  constructor() {
    super();
  }

  async getAll(request: NextRequest) {
    return this.handleRequest(async () => {
      const options = this.getPaginationParams(request);
      const { searchParams } = new URL(request.url);
      const searchTerm = searchParams.get("search");

      let result;
      if (searchTerm) {
        result = await this.userService.searchUsers(searchTerm, options);
      } else {
        const skip = (options.page - 1) * options.limit;
        const resultWithItems = await this.userService.findAll(
          undefined,
          skip,
          options.limit
        );
        result = {
          data: resultWithItems.items,
          total: resultWithItems.total,
        };
      }

      return this.paginated(
        result.data,
        result.total,
        options.page || 1,
        options.limit || 10,
        "Users retrieved successfully"
      );
    });
  }

  async getById(id: string) {
    return this.handleRequest(async () => {
      const user = await this.userService.findById(id);
      return this.success(user);
    });
  }

  async create(request: NextRequest) {
    return this.handleRequest(async () => {
      const body = await request.json();
      const user = await this.userService.create(body);
      return this.created(user, "User created successfully");
    });
  }

  async update(id: string, request: NextRequest) {
    return this.handleRequest(async () => {
      const body = await request.json();
      const user = await this.userService.update(id, body);
      return this.success(user, "User updated successfully");
    });
  }

  async delete(id: string) {
    return this.handleRequest(async () => {
      await this.userService.delete(id);
      return this.success(null, "User deleted successfully");
    });
  }
}

export const userController = new UserController();
