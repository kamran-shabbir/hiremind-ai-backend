import { ApiProperty } from '@nestjs/swagger';

export type Recommendation = 'strong_fit' | 'potential' | 'weak_fit';

export class RankedCandidateDto {
  @ApiProperty({ example: 'cand-1' })
  id: string;

  @ApiProperty({ example: 'Ada Lovelace' })
  name: string;

  @ApiProperty({ minimum: 0, maximum: 100, example: 100 })
  matchScore: number;

  @ApiProperty({ type: [String], example: ['Python', 'FastAPI', 'PostgreSQL'] })
  matchedSkills: string[];

  @ApiProperty({ type: [String], example: [] })
  missingSkills: string[];

  @ApiProperty({ enum: ['strong_fit', 'potential', 'weak_fit'], example: 'strong_fit' })
  recommendation: Recommendation;

  @ApiProperty({ example: 'Matched all 3 required skills (Python, FastAPI, PostgreSQL).' })
  rationale: string;
}

export interface AiScreeningResult {
  jobTitle: string;
  rankings: RankedCandidateDto[];
  model: string;
  promptVersion: string;
}

export class ScreeningRunResponseDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  id: string;

  @ApiProperty({ example: '2026-12-28T05:33:42.000Z' })
  createdAt: string;

  @ApiProperty({ example: 'Senior Backend Engineer' })
  jobTitle: string;

  @ApiProperty({ type: [RankedCandidateDto] })
  rankings: RankedCandidateDto[];

  @ApiProperty({ example: 'fake-model' })
  model: string;

  @ApiProperty({ example: 'candidate_rank@v1' })
  promptVersion: string;
}

export class ScreeningRunsListResponseDto {
  @ApiProperty({ type: [ScreeningRunResponseDto] })
  items: ScreeningRunResponseDto[];
}
