import {
  BadGatewayException,
  ServiceUnavailableException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { AppConfig } from '../../config/env.validation';
import { AiResumesClient } from './ai-resumes.client';

function createClient(values: Partial<Record<keyof AppConfig, string | undefined>>) {
  const config = {
    get: jest.fn((key: keyof AppConfig) => values[key]),
  } as unknown as ConfigService<AppConfig, true>;
  return new AiResumesClient(config);
}

describe('AiResumesClient', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  const payload = {
    candidateName: 'Ada Lovelace',
    targetRole: 'Full-Stack Engineer',
    resumeText: 'Ada Lovelace has 6 years of experience with TypeScript, React, and NestJS.',
  };

  it('throws ServiceUnavailableException when AI service env is missing', async () => {
    const client = createClient({ AI_SERVICE_URL: undefined, AI_SERVICE_API_KEY: undefined });
    await expect(client.analyze(payload)).rejects.toThrow(ServiceUnavailableException);
  });

  it('posts to AI service with X-Internal-Api-Key and returns parsed result', async () => {
    const client = createClient({
      AI_SERVICE_URL: 'http://localhost:8000/',
      AI_SERVICE_API_KEY: 'internal-secret-key-1234',
    });
    const upstream = {
      candidateName: 'Ada Lovelace',
      targetRole: 'Full-Stack Engineer',
      summary: 'Strong full-stack engineer.',
      skills: ['TypeScript', 'React', 'NestJS'],
      experienceYears: 6,
      fitScore: 86,
      highlights: ['Matched TypeScript, React, NestJS'],
      model: 'fake-model',
      promptVersion: 'resume_analyze@v1',
    };

    const fetchSpy = jest.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(upstream), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const result = await client.analyze(payload, 'req-42');

    expect(result).toEqual(upstream);
    expect(fetchSpy).toHaveBeenCalledWith(
      'http://localhost:8000/api/v1/resumes/analyze',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          'X-Internal-Api-Key': 'internal-secret-key-1234',
          'x-request-id': 'req-42',
        }),
      }),
    );
  });

  it('throws ServiceUnavailableException when upstream fetch fails', async () => {
    const client = createClient({
      AI_SERVICE_URL: 'http://localhost:8000',
      AI_SERVICE_API_KEY: 'internal-secret-key-1234',
    });
    jest.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('ECONNREFUSED'));

    await expect(client.analyze(payload)).rejects.toThrow(ServiceUnavailableException);
  });

  it('maps upstream 422 to UnprocessableEntityException and 502 to BadGatewayException', async () => {
    const client = createClient({
      AI_SERVICE_URL: 'http://localhost:8000',
      AI_SERVICE_API_KEY: 'internal-secret-key-1234',
    });

    jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ error: { code: 'VALIDATION_ERROR', message: 'Invalid input' } }), {
        status: 422,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    await expect(client.analyze(payload)).rejects.toThrow(UnprocessableEntityException);

    jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ error: { code: 'AI_PROVIDER_ERROR', message: 'Upstream failed' } }), {
        status: 502,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    await expect(client.analyze(payload)).rejects.toThrow(BadGatewayException);
  });
});
