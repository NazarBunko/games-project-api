import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';

@Injectable()
export class OwnershipGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();

    const userFromToken = request.user;

    if (!userFromToken) {
      throw new ForbiddenException('User not authenticated');
    }

    const requestedUserId = request.params?.userId || request.body?.userId;

    if (!requestedUserId) {
      throw new ForbiddenException(
        'User ID not found in request parameters or body',
      );
    }

    if (String(userFromToken.id) !== String(requestedUserId)) {
      throw new ForbiddenException('You can only access your own data');
    }

    return true;
  }
}
