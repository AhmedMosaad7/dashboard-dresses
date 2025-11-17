import { ZodSchema } from "zod";
import { ValidationError } from "../utils/errors";

export class BaseService {
  /**
   * Validate data against a Zod schema
   * Throws ValidationError if validation fails
   */
  protected validate<T>(schema: ZodSchema<T>, data: unknown): T {
    const result = schema.safeParse(data);

    if (!result.success) {
      const errors = result.error.issues.map((err) => ({
        path: err.path.join("."),
        message: err.message,
      }));

      throw new ValidationError("Validation failed", errors);
    }

    return result.data;
  }
}
