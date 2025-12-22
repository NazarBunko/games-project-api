import { Injectable } from '@nestjs/common';
import { GameType } from '@prisma/client';
import { CreateGameDto } from './dto/create-game.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class GamesService {
  constructor(private prisma: PrismaService) {}

  async create(createGameDto: CreateGameDto) {
    return this.prisma.client.gameResult.create({
      data: {
        gameType: createGameDto.game,
        score: createGameDto.score,
        difficulty: createGameDto.difficulty,
        userId: createGameDto.userId,
      },
    });
  }

  async findAll() {
    return this.prisma.client.gameResult.findMany({
      include: { user: true },
    });
  }

  async getGameStats(userId: string, gameType: GameType) {
    const groups = await this.prisma.client.gameResult.groupBy({
      by: ['difficulty'],
      where: {
        userId,
        gameType,
      },
      _avg: { score: true },
      _max: { score: true },
    });

    const result = {};

    for (const group of groups) {
      const lastGame = await this.prisma.client.gameResult.findFirst({
        where: {
          userId,
          gameType,
          difficulty: group.difficulty,
        },
        orderBy: { playedAt: 'desc' },
      });

      const key = group.difficulty || 'DEFAULT';

      result[key] = {
        bestGame: Math.round(group._max.score || 0),
        average: Math.round(group._avg.score || 0),
        lastGame: lastGame?.score || 0,
      };
    }

    return result;
  }
}
