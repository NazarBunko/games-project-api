import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CHALLENGE_LIMITS } from './constants/challenges.constants';

@Injectable()
export class ChallengesService {
  constructor(private prisma: PrismaService) {}

  async getDailyChallenge(userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const existingChallenge = await this.prisma.dailyChallenge.findFirst({
      where: {
        userId: userId,
        createdAt: {
          gte: today,
          lt: tomorrow,
        },
      },
    });

    if (existingChallenge) {
      return existingChallenge;
    }

    return this.createChallenge(userId);
  }

  private async createChallenge(userId: string) {
    return this.prisma.dailyChallenge.create({
      data: {
        userId,

        reactionTest: this.getRandomInt(
          CHALLENGE_LIMITS.REACTION_TEST.MIN,
          CHALLENGE_LIMITS.REACTION_TEST.MAX,
        ),

        rapidFireNormal: this.getRandomInt(
          CHALLENGE_LIMITS.RAPID_FIRE.NORMAL.MIN,
          CHALLENGE_LIMITS.RAPID_FIRE.NORMAL.MAX,
        ),

        rapidFireHard: this.getRandomInt(
          CHALLENGE_LIMITS.RAPID_FIRE.HARD.MIN,
          CHALLENGE_LIMITS.RAPID_FIRE.HARD.MAX,
        ),

        precisionDrop: this.getRandomInt(
          CHALLENGE_LIMITS.PRECISION_DROP.MIN,
          CHALLENGE_LIMITS.PRECISION_DROP.MAX,
        ),

        spotTheDifference: this.getRandomInt(
          CHALLENGE_LIMITS.SPOT_THE_DIFFERENCE.MIN,
          CHALLENGE_LIMITS.SPOT_THE_DIFFERENCE.MAX,
        ),
      },
    });
  }

  private getRandomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
}
