import { Module } from '@nestjs/common';
import { AiScreeningClient } from './ai-screening.client';
import { ScreeningController } from './screening.controller';
import { ScreeningService } from './screening.service';

@Module({
  controllers: [ScreeningController],
  providers: [AiScreeningClient, ScreeningService],
})
export class ScreeningModule {}
