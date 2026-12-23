import { Test } from '@nestjs/testing';
import { AiResumesClient, type AiResumeAnalysisResult } from './ai-resumes.client';
import { ResumesService } from './resumes.service';

describe('ResumesService', () => {
  let service: ResumesService;
  const mockAnalyze = jest.fn();

  beforeEach(async () => {
    mockAnalyze.mockReset();
    const moduleRef = await Test.createTestingModule({
      providers: [
        ResumesService,
        { provide: AiResumesClient, useValue: { analyze: mockAnalyze } },
      ],
    }).compile();

    service = moduleRef.get(ResumesService);
  });

  it('delegates to AiResumesClient and attaches requestId when present', async () => {
    const upstream: AiResumeAnalysisResult = {
      candidateName: 'Ada Lovelace',
      targetRole: 'Senior Full-Stack Engineer',
      summary: 'Strong full-stack background across TypeScript and NestJS.',
      skills: ['TypeScript', 'React', 'NestJS'],
      experienceYears: 6,
      fitScore: 88,
      highlights: ['Matched TypeScript, React, NestJS'],
      model: 'fake-model',
      promptVersion: 'resume_analyze@v1',
    };
    mockAnalyze.mockResolvedValue(upstream);

    const dto = {
      candidateName: 'Ada Lovelace',
      targetRole: 'Senior Full-Stack Engineer',
      resumeText: 'Ada Lovelace has 6 years of experience with TypeScript, React, and NestJS.',
    };

    const result = await service.analyze(dto, 'req-123');

    expect(mockAnalyze).toHaveBeenCalledWith(dto, 'req-123');
    expect(result).toEqual({ ...upstream, requestId: 'req-123' });
  });

  it('omits requestId when none is provided', async () => {
    const upstream: AiResumeAnalysisResult = {
      candidateName: null,
      targetRole: 'Backend Engineer',
      summary: 'Solid backend profile.',
      skills: ['Python', 'FastAPI'],
      experienceYears: null,
      fitScore: 72,
      highlights: ['Matched Python, FastAPI'],
      model: 'fake-model',
      promptVersion: 'resume_analyze@v1',
    };
    mockAnalyze.mockResolvedValue(upstream);

    const result = await service.analyze({
      targetRole: 'Backend Engineer',
      resumeText: 'Built Python and FastAPI backend services with PostgreSQL.',
    });

    expect(result).toEqual(upstream);
    expect('requestId' in result).toBe(false);
  });
});
