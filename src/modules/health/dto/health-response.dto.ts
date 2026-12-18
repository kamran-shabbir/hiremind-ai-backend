import { ApiProperty } from '@nestjs/swagger';

export class HealthResponseDto {
  @ApiProperty({ enum: ['ok'], example: 'ok' })
  status: 'ok';

  @ApiProperty({ example: 'hiremind-ai-backend' })
  service: string;

  @ApiProperty({ example: '0.1.0' })
  version: string;
}
