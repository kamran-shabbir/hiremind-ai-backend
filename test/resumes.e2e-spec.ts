import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { AiResumesClient } from '../src/modules/resumes/ai-resumes.client';

describe('Resumes (e2e)', () => {
  let app: INestApplication;
  const mockAnalyze = jest.fn();

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(AiResumesClient)
      .useValue({ analyze: mockAnalyze })
      .compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  beforeEach(() => {
    mockAnalyze.mockReset();
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /api/v1/resumes/analyze returns structured analysis with requestId', async () => {
    mockAnalyze.mockResolvedValue({
      candidateName: 'Ada Lovelace',
      targetRole: 'Senior Full-Stack Engineer',
      summary: 'Ada Lovelace has strong TypeScript, React, and NestJS experience.',
      skills: ['TypeScript', 'React', 'NestJS'],
      experienceYears: 6,
      fitScore: 88,
      highlights: ['Matched TypeScript, React, NestJS'],
      model: 'fake-model',
      promptVersion: 'resume_analyze@v1',
    });

    const res = await request(app.getHttpServer())
      .post('/api/v1/resumes/analyze')
      .set('X-Request-Id', 'e2e-req-1')
      .send({
        candidateName: 'Ada Lovelace',
        targetRole: 'Senior Full-Stack Engineer',
        resumeText:
          'Ada Lovelace has 6 years of experience building TypeScript, React, and NestJS apps.',
      })
      .expect(200);

    expect(res.body).toMatchObject({
      candidateName: 'Ada Lovelace',
      targetRole: 'Senior Full-Stack Engineer',
      skills: ['TypeScript', 'React', 'NestJS'],
      experienceYears: 6,
      fitScore: 88,
      model: 'fake-model',
      promptVersion: 'resume_analyze@v1',
      requestId: 'e2e-req-1',
    });
    expect(res.headers['x-request-id']).toBe('e2e-req-1');
    expect(mockAnalyze).toHaveBeenCalledTimes(1);
  });

  it('POST /api/v1/resumes/analyze returns 400 error envelope on invalid payload', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/resumes/analyze')
      .send({
        targetRole: 'A',
        resumeText: 'Too short',
      })
      .expect(400);

    expect(res.body.error).toMatchObject({
      code: 'BAD_REQUEST',
      message: 'Validation failed',
    });
    expect(Array.isArray(res.body.error.details)).toBe(true);
    expect(mockAnalyze).not.toHaveBeenCalled();
  });
});
