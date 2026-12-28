import { Test } from '@nestjs/testing';
import { AiScreeningClient } from './ai-screening.client';
import type { RankCandidatesDto } from './dto/rank-candidates.dto';
import type { AiScreeningResult } from './dto/screening-response.dto';
import { ScreeningService } from './screening.service';

describe('ScreeningService', () => {
  let service: ScreeningService;
  let aiClient: { rankCandidates: jest.Mock };

  const sampleDto: RankCandidatesDto = {
    jobTitle: 'Backend Engineer',
    requiredSkills: ['Python', 'FastAPI'],
    candidates: [
      {
        id: 'cand-1',
        name: 'Alice',
        resumeText: 'Experienced Python and FastAPI backend engineer.',
      },
    ],
  };

  const sampleAiResult: AiScreeningResult = {
    jobTitle: 'Backend Engineer',
    model: 'fake-model',
    promptVersion: 'candidate_rank@v1',
    rankings: [
      {
        id: 'cand-1',
        name: 'Alice',
        matchScore: 100,
        matchedSkills: ['Python', 'FastAPI'],
        missingSkills: [],
        recommendation: 'strong_fit',
        rationale: 'Matched all 2 required skills (Python, FastAPI).',
      },
    ],
  };

  beforeEach(async () => {
    aiClient = {
      rankCandidates: jest.fn().mockResolvedValue(sampleAiResult),
    };

    const moduleRef = await Test.createTestingModule({
      providers: [ScreeningService, { provide: AiScreeningClient, useValue: aiClient }],
    }).compile();

    service = moduleRef.get(ScreeningService);
  });

  it('delegates ranking to AiScreeningClient and stores run metadata', async () => {
    const run = await service.rankCandidates(sampleDto);

    expect(aiClient.rankCandidates).toHaveBeenCalledWith(sampleDto);
    expect(run.id).toBeDefined();
    expect(new Date(run.createdAt).toISOString()).toBe(run.createdAt);
    expect(run.jobTitle).toBe('Backend Engineer');
    expect(run.rankings).toEqual(sampleAiResult.rankings);
    expect(service.listRuns().items).toEqual([run]);
  });

  it('caps stored history at 20 runs with most recent first', async () => {
    for (let index = 1; index <= 25; index += 1) {
      aiClient.rankCandidates.mockResolvedValueOnce({
        ...sampleAiResult,
        jobTitle: `Role ${index}`,
      });
      await service.rankCandidates({ ...sampleDto, jobTitle: `Role ${index}` });
    }

    const { items } = service.listRuns();
    expect(items).toHaveLength(20);
    expect(items[0]?.jobTitle).toBe('Role 25');
    expect(items[19]?.jobTitle).toBe('Role 6');
  });
});
