import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { GamesService } from './games.service';
import { CreateGameDto } from './dto/create-game.dto';
import { GameType } from '@prisma/client';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { OwnershipGuard } from 'src/auth/guards/ownership.guard';

@Controller('games')
export class GamesController {
  constructor(private readonly gamesService: GamesService) {}

  @Post()
  @UseGuards(JwtAuthGuard, OwnershipGuard)
  create(@Body() createGameDto: CreateGameDto) {
    return this.gamesService.create(createGameDto);
  }

  @Get('stats/:userId/:gameType')
  @UseGuards(JwtAuthGuard, OwnershipGuard)
  getGameStats(
    @Param('userId') userId: string,
    @Param('gameType') gameType: GameType,
  ) {
    return this.gamesService.getGameStats(userId, gameType);
  }
}
