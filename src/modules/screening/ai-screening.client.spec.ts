import { BadGatewayException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { AppConfig } from '../../config/env.validation';
import { AiScreeningClient } from './ai-screening.client';
import type { RankCandidatesDto } from './dto/rank-candidates.dto';

describe('AiScreeningClient', () => {
  const payload: RankCandidatesDto = {
    jobTitle: 'Backend Engineer',
    requiredSkills: ['Python'],
    candidates: [
      {
        id: 'cand-1',
        name: 'Alice',
        resumeText: 'Python engineer with FastAPI experience.',
      },
    ],
  };

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('sends request with X-Internal-Api-Key and parses AI response', async () => {
    const aiResponse = {
      jobTitle: 'Backend Engineer',
      model: 'fake-model',
      promptVersion: 'candidate_rank@v1',
      rankings: [],
    };
    const fetchSpy = jest.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(aiResponse), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const config = {
      get: (key: keyof AppConfig) =>
        key === 'AI_SERVICE_URL' ? 'http://localhost:8000' : 'internal-secret-key-1234',
    } as unknown as ConfigService<AppConfig, true>;

    const client = new AiScreeningClient(config);
    await expect(client.rankCandidates(payload)).resolves.toEqual(aiResponse);

    expect(fetchSpy).toHaveBeenCalledWith(
      'http://localhost:8000/api/v1/screening/rank',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          'X-Internal-Api-Key': 'internal-secret-key-1234',
        }),
      }),
    );
  });

  it('throws BadGatewayException when AI service configuration is missing', async () => {
    const config = {
      get: () => undefined,
    } as unknown as ConfigService<AppConfig, true>;

    const client = new AiScreeningClient(config);
    await expect(client.rankCandidates(payload)).rejects.toThrow(BadGatewayException);
  });

  it('throws BadGatewayException when AI service returns an error status', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('Unauthorized', { status: 401 }));

    const config = {
      get: (key: keyof AppConfig) =>
        key === 'AI_SERVICE_URL' ? 'http://localhost:8000' : 'internal-secret-key-1234',
    } as unknown as ConfigService<AppConfig, true>;

    const client = new AiScreeningClient(config);
    await expect(client.rankCandidates(payload)).rejects.toThrow(BadGatewayException);
  });
});
