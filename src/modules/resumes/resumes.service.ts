import { Injectable } from '@nestjs/common';
import { AiResumesClient } from './ai-resumes.client';
import type { AnalyzeResumeDto } from './dto/analyze-resume.dto';
import type { AnalyzeResumeResponseDto } from './dto/analyze-resume-response.dto';

@Injectable()
export class ResumesService {
  constructor(private readonly aiResumesClient: AiResumesClient) {}

  async analyze(
    dto: AnalyzeResumeDto,
    requestId?: string,
  ): Promise<AnalyzeResumeResponseDto> {
    const analysis = await this.aiResumesClient.analyze(dto, requestId);
    return {
      ...analysis,
      ...(requestId ? { requestId } : {}),
    };
  }
}
