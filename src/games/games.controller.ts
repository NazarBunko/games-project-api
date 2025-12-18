import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { GamesService } from './games.service';
import { CreateGameDto } from './dto/create-game.dto';
import { GameType } from '@prisma/client';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';

@Controller('games')
export class GamesController {
  constructor(private readonly gamesService: GamesService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() createGameDto: CreateGameDto) {
    return this.gamesService.create(createGameDto);
  }

  @Get()
  findAll() {
    return this.gamesService.findAll();
  }

  @Get('stats/:userId/:gameType')
  @UseGuards(JwtAuthGuard)
  getGameStats(
    @Param('userId') userId: string,
    @Param('gameType') gameType: GameType,
  ) {
    return this.gamesService.getGameStats(userId, gameType);
  }
}
