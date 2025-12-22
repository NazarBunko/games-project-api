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

    let challenge = await this.prisma.client.dailyChallenge.findFirst({
      where: {
        userId: userId,
        createdAt: {
          gte: today,
          lt: tomorrow,
        },
      },
    });

    if (!challenge) {
      challenge = await this.createChallenge(userId);
    }

    const gameResults = await this.prisma.client.gameResult.groupBy({
      by: ['gameType', 'difficulty'],
      where: {
        userId,
        playedAt: {
          gte: today,
          lt: tomorrow,
        },
      },
      _sum: {
        score: true,
      },
    });

    const scores = this.mapScoresToMap(gameResults);

    const isCompleted =
      scores['REACTION_TEST'] >= challenge.reactionTest &&
      scores['RAPID_FIRE_NORMAL'] >= challenge.rapidFireNormal &&
      scores['RAPID_FIRE_HARD'] >= challenge.rapidFireHard &&
      scores['PRECISION_DROP'] >= challenge.precisionDrop &&
      scores['SPOT_THE_DIFFERENCE'] >= challenge.spotTheDifference;

    if (isCompleted && !challenge.isDone) {
      await this.prisma.client.dailyChallenge.update({
        where: { id: challenge.id },
        data: { isDone: true },
      });
      challenge.isDone = true;
    }

    return {
      ...challenge,
      isCompleted,
      progress: scores,
    };
  }

  private async createChallenge(userId: string) {
    return this.prisma.client.dailyChallenge.create({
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

  private mapScoresToMap(
    results: {
      gameType: string;
      difficulty: string | null;
      _sum: { score: number | null };
    }[],
  ) {
    const map = {
      REACTION_TEST: 0,
      RAPID_FIRE_NORMAL: 0,
      RAPID_FIRE_HARD: 0,
      PRECISION_DROP: 0,
      SPOT_THE_DIFFERENCE: 0,
    };

    results.forEach((r) => {
      const score = r._sum.score || 0;

      if (r.gameType === 'REACTION_TEST') {
        map.REACTION_TEST += score;
      } else if (r.gameType === 'PRECISION_DROP') {
        map.PRECISION_DROP += score;
      } else if (r.gameType === 'SPOT_THE_DIFFERENCE') {
        map.SPOT_THE_DIFFERENCE += score;
      } else if (r.gameType === 'RAPID_FIRE') {
        if (r.difficulty === 'NORMAL') {
          map.RAPID_FIRE_NORMAL += score;
        } else if (r.difficulty === 'HARD') {
          map.RAPID_FIRE_HARD += score;
        }
      }
    });

    return map;
  }
}
