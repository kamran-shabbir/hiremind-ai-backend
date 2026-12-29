import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { AiScreeningClient } from './ai-screening.client';
import type { RankCandidatesDto } from './dto/rank-candidates.dto';
import type {
  ScreeningRunResponseDto,
  ScreeningRunsListResponseDto,
} from './dto/screening-response.dto';

@Injectable()
export class ScreeningService {
  static readonly MAX_HISTORY = 20;
  private readonly runs: ScreeningRunResponseDto[] = [];

  constructor(private readonly aiClient: AiScreeningClient) {}

  async rankCandidates(dto: RankCandidatesDto): Promise<ScreeningRunResponseDto> {
    const result = await this.aiClient.rankCandidates(dto);
    const run: ScreeningRunResponseDto = {
      id: randomUUID(),
      createdAt: new Date().toISOString(),
      jobTitle: result.jobTitle,
      rankings: result.rankings,
      model: result.model,
      promptVersion: result.promptVersion,
    };

    this.runs.unshift(run);
    if (this.runs.length > ScreeningService.MAX_HISTORY) {
      this.runs.length = ScreeningService.MAX_HISTORY;
    }

    return run;
  }

  listRuns(): ScreeningRunsListResponseDto {
    return { items: [...this.runs] };
  }
}
