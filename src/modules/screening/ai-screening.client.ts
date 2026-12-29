import { BadGatewayException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { AppConfig } from '../../config/env.validation';
import type { RankCandidatesDto } from './dto/rank-candidates.dto';
import type { AiScreeningResult } from './dto/screening-response.dto';

@Injectable()
export class AiScreeningClient {
  private readonly logger = new Logger(AiScreeningClient.name);

  constructor(private readonly config: ConfigService<AppConfig, true>) {}

  async rankCandidates(payload: RankCandidatesDto): Promise<AiScreeningResult> {
    const baseUrl = this.config.get('AI_SERVICE_URL', { infer: true });
    const apiKey = this.config.get('AI_SERVICE_API_KEY', { infer: true });

    if (!baseUrl || !apiKey) {
      throw new BadGatewayException('AI service is not configured');
    }

    const endpoint = `${baseUrl.replace(/\/+$/, '')}/api/v1/screening/rank`;
    let response: Response;
    try {
      response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          'X-Internal-Api-Key': apiKey,
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(15_000),
      });
    } catch (error) {
      this.logger.warn(
        `AI screening request failed: ${error instanceof Error ? error.message : String(error)}`,
      );
      throw new BadGatewayException('Unable to reach AI screening service');
    }

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      this.logger.warn(`AI screening returned ${response.status}: ${errorText}`);
      throw new BadGatewayException(`AI screening service returned status ${response.status}`);
    }

    return (await response.json()) as AiScreeningResult;
  }
}
