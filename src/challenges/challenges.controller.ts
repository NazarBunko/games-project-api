import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ChallengesService } from './challenges.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';

@Controller('challenges')
export class ChallengesController {
  constructor(private readonly challengesService: ChallengesService) {}

  @Get('/:userId')
  @UseGuards(JwtAuthGuard)
  getDailyChallenge(@Param('userId') userId: string) {
    return this.challengesService.getDailyChallenge(userId);
  }
}
