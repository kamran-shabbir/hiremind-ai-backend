import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';

describe('HealthController', () => {
  let controller: HealthController;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        HealthService,
        { provide: ConfigService, useValue: { get: () => 'hiremind-ai-backend' } },
      ],
    }).compile();

    controller = moduleRef.get(HealthController);
  });

  it('returns ok status with service name', () => {
    expect(controller.check()).toEqual(
      expect.objectContaining({ status: 'ok', service: 'hiremind-ai-backend' }),
    );
  });
});
