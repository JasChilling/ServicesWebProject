import type { GraphQLContext } from '../graphql/context.js';
import { UserRole, type UserRoleValue } from '../shared/enums/index.js';
import { forbidden, unauthorized } from '../shared/errors.js';

export function requireAuth(context: GraphQLContext) {
  if (!context.user) {
    throw unauthorized();
  }

  return context.user;
}

export function requireRole(context: GraphQLContext, roles: UserRoleValue[] = [UserRole.ADMIN]) {
  const user = requireAuth(context);

  if (!roles.includes(user.role)) {
    throw forbidden();
  }

  return user;
}
