import { Test } from '@nestjs/testing';
import type { RankCandidatesDto } from './dto/rank-candidates.dto';
import type { ScreeningRunResponseDto } from './dto/screening-response.dto';
import { ScreeningController } from './screening.controller';
import { ScreeningService } from './screening.service';

describe('ScreeningController', () => {
  let controller: ScreeningController;
  let screeningService: {
    rankCandidates: jest.Mock;
    listRuns: jest.Mock;
  };

  const sampleRun: ScreeningRunResponseDto = {
    id: 'run-1',
    createdAt: '2026-12-28T05:33:42.000Z',
    jobTitle: 'Backend Engineer',
    model: 'fake-model',
    promptVersion: 'candidate_rank@v1',
    rankings: [
      {
        id: 'cand-1',
        name: 'Alice',
        matchScore: 100,
        matchedSkills: ['Python'],
        missingSkills: [],
        recommendation: 'strong_fit',
        rationale: 'Matched all 1 required skills (Python).',
      },
    ],
  };

  beforeEach(async () => {
    screeningService = {
      rankCandidates: jest.fn().mockResolvedValue(sampleRun),
      listRuns: jest.fn().mockReturnValue({ items: [sampleRun] }),
    };

    const moduleRef = await Test.createTestingModule({
      controllers: [ScreeningController],
      providers: [{ provide: ScreeningService, useValue: screeningService }],
    }).compile();

    controller = moduleRef.get(ScreeningController);
  });

  it('delegates rankCandidates to ScreeningService', async () => {
    const dto: RankCandidatesDto = {
      jobTitle: 'Backend Engineer',
      requiredSkills: ['Python'],
      candidates: [
        {
          id: 'cand-1',
          name: 'Alice',
          resumeText: 'Senior Python engineer with 6 years experience.',
        },
      ],
    };

    await expect(controller.rankCandidates(dto)).resolves.toEqual(sampleRun);
    expect(screeningService.rankCandidates).toHaveBeenCalledWith(dto);
  });

  it('delegates listRuns to ScreeningService', () => {
    expect(controller.listRuns()).toEqual({ items: [sampleRun] });
    expect(screeningService.listRuns).toHaveBeenCalledTimes(1);
  });
});
