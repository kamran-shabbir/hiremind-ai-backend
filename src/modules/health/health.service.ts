import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { AppConfig } from '../../config/env.validation';
import type { HealthResponseDto } from './dto/health-response.dto';

@Injectable()
export class HealthService {
  constructor(private readonly config: ConfigService<AppConfig, true>) {}

  check(): HealthResponseDto {
    return {
      status: 'ok',
      service: this.config.get('APP_NAME', { infer: true }),
      version: process.env.npm_package_version ?? '0.1.0',
    };
  }
}
