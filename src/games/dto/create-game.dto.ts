import { IsEnum, IsInt, IsOptional, Min, IsString } from 'class-validator';
import { GameType, Difficulty } from '@prisma/client';

export class CreateGameDto {
  @IsEnum(GameType)
  game: GameType;

  @IsInt()
  @Min(0)
  score: number;

  @IsOptional()
  @IsEnum(Difficulty)
  difficulty?: Difficulty;

  @IsString()
  userId: string;
}
