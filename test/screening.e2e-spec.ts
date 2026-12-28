import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { AiScreeningClient } from '../src/modules/screening/ai-screening.client';
import type { RankCandidatesDto } from '../src/modules/screening/dto/rank-candidates.dto';
import type { AiScreeningResult } from '../src/modules/screening/dto/screening-response.dto';

describe('Screening (e2e)', () => {
  let app: INestApplication;

  const mockAiClient = {
    rankCandidates: jest.fn(async (dto: RankCandidatesDto): Promise<AiScreeningResult> => ({
      jobTitle: dto.jobTitle,
      model: 'fake-model',
      promptVersion: 'candidate_rank@v1',
      rankings: dto.candidates.map((candidate, index) => ({
        id: candidate.id,
        name: candidate.name,
        matchScore: index === 0 ? 100 : 50,
        matchedSkills: index === 0 ? dto.requiredSkills : dto.requiredSkills.slice(0, 1),
        missingSkills: index === 0 ? [] : dto.requiredSkills.slice(1),
        recommendation: index === 0 ? 'strong_fit' : 'potential',
        rationale: `Evaluated ${candidate.name} against ${dto.requiredSkills.join(', ')}.`,
      })),
    })),
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(AiScreeningClient)
      .useValue(mockAiClient)
      .compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /api/v1/screening/rank validates, ranks, and stores run history', async () => {
    const payload = {
      jobTitle: 'Senior Backend Engineer',
      requiredSkills: ['TypeScript', 'NestJS'],
      candidates: [
        {
          id: 'cand-1',
          name: 'Ada Lovelace',
          resumeText: 'Built scalable APIs with TypeScript and NestJS for 6 years.',
        },
        {
          id: 'cand-2',
          name: 'Alan Turing',
          resumeText: 'Strong TypeScript developer experienced in distributed systems.',
        },
      ],
    };

    const postRes = await request(app.getHttpServer())
      .post('/api/v1/screening/rank')
      .send(payload)
      .expect(201);

    expect(postRes.body).toMatchObject({
      jobTitle: 'Senior Backend Engineer',
      model: 'fake-model',
      promptVersion: 'candidate_rank@v1',
    });
    expect(typeof postRes.body.id).toBe('string');
    expect(typeof postRes.body.createdAt).toBe('string');
    expect(postRes.body.rankings).toHaveLength(2);

    const listRes = await request(app.getHttpServer()).get('/api/v1/screening/runs').expect(200);
    expect(listRes.body.items).toHaveLength(1);
    expect(listRes.body.items[0].id).toBe(postRes.body.id);
  });

  it('POST /api/v1/screening/rank returns 400 error envelope on invalid payload', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/screening/rank')
      .send({
        jobTitle: 'A',
        requiredSkills: [],
        candidates: [{ id: 'c1', name: 'Bob', resumeText: 'too short' }],
      })
      .expect(400);

    expect(res.body.error).toMatchObject({
      code: 'BAD_REQUEST',
      message: 'Validation failed',
    });
    expect(res.body.error.requestId).toBeDefined();
  });
});
