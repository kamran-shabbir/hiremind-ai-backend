import { Module } from '@nestjs/common';
import { AiResumesClient } from './ai-resumes.client';
import { ResumesController } from './resumes.controller';
import { ResumesService } from './resumes.service';

@Module({
  controllers: [ResumesController],
  providers: [ResumesService, AiResumesClient],
  exports: [ResumesService],
})
export class ResumesModule {}
