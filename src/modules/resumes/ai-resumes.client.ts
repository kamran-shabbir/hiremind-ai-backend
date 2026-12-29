import {
  BadGatewayException,
  BadRequestException,
  Injectable,
  Logger,
  ServiceUnavailableException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { AppConfig } from '../../config/env.validation';
import { REQUEST_ID_HEADER } from '../../common/middleware/request-id.middleware';
import type { AnalyzeResumeDto } from './dto/analyze-resume.dto';
import type { AnalyzeResumeResponseDto } from './dto/analyze-resume-response.dto';

export type AiResumeAnalysisResult = Omit<AnalyzeResumeResponseDto, 'requestId'>;

interface UpstreamErrorPayload {
  error?: { code?: string; message?: string; details?: unknown };
}

@Injectable()
export class AiResumesClient {
  private readonly logger = new Logger(AiResumesClient.name);

  constructor(private readonly configService: ConfigService<AppConfig, true>) {}

  async analyze(
    payload: AnalyzeResumeDto,
    requestId?: string,
  ): Promise<AiResumeAnalysisResult> {
    const baseUrl = this.configService.get('AI_SERVICE_URL', { infer: true });
    const apiKey = this.configService.get('AI_SERVICE_API_KEY', { infer: true });

    if (!baseUrl || !apiKey) {
      throw new ServiceUnavailableException('AI service is not configured');
    }

    const endpoint = `${baseUrl.replace(/\/+$/, '')}/api/v1/resumes/analyze`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'X-Internal-Api-Key': apiKey,
    };
    if (requestId) {
      headers[REQUEST_ID_HEADER] = requestId;
    }

    let response: Response;
    try {
      response = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(30_000),
      });
    } catch (error) {
      this.logger.warn(
        { requestId, endpoint, err: error instanceof Error ? error.message : String(error) },
        'Failed to reach AI service',
      );
      throw new ServiceUnavailableException('AI service is unavailable');
    }

    if (!response.ok) {
      await this.throwMappedUpstreamError(response, requestId);
    }

    try {
      return (await response.json()) as AiResumeAnalysisResult;
    } catch {
      throw new BadGatewayException('AI service returned an invalid response');
    }
  }

  private async throwMappedUpstreamError(
    response: Response,
    requestId?: string,
  ): Promise<never> {
    const payload = (await response.json().catch(() => null)) as UpstreamErrorPayload | null;
    const message = payload?.error?.message ?? `AI service error (${response.status})`;

    this.logger.warn(
      { requestId, status: response.status, code: payload?.error?.code },
      'AI service returned error response',
    );

    if (response.status === 400) {
      throw new BadRequestException(message);
    }
    if (response.status === 422) {
      throw new UnprocessableEntityException(message);
    }
    if (response.status === 503 || response.status === 504) {
      throw new ServiceUnavailableException(message);
    }
    throw new BadGatewayException(message);
  }
}
