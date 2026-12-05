import { ERRORS } from '../config/constants.js';
import { AppError } from './errorHandler.js';

function describeIssues(issues) {
  return issues
    .map(({ path, message }) =>
      path.length ? `${path.join('.')}: ${message}` : message,
    )
    .join('; ');
}

/** Validates req[part] with a zod schema and stores the parsed value on req.valid[part]. */
export function validate(schema, part = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[part]);
    if (!result.success) {
      throw new AppError(
        ERRORS.VALIDATION,
        describeIssues(result.error.issues),
      );
    }
    req.valid = { ...req.valid, [part]: result.data };
    next();
  };
}
