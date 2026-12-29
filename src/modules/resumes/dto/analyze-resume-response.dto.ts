import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AnalyzeResumeResponseDto {
  @ApiProperty({ type: String, nullable: true, example: 'Ada Lovelace' })
  candidateName: string | null;

  @ApiProperty({ example: 'Senior Full-Stack Engineer' })
  targetRole: string;

  @ApiProperty({
    example:
      'Ada Lovelace is a Senior Full-Stack Engineer candidate with approximately 6 years of experience.',
  })
  summary: string;

  @ApiProperty({ type: [String], example: ['TypeScript', 'React', 'Node.js', 'NestJS'] })
  skills: string[];

  @ApiProperty({ type: Number, nullable: true, example: 6 })
  experienceYears: number | null;

  @ApiProperty({ minimum: 0, maximum: 100, example: 88 })
  fitScore: number;

  @ApiProperty({
    type: [String],
    example: ['Matched technical stack: TypeScript, React, Node.js, NestJS.'],
  })
  highlights: string[];

  @ApiProperty({ example: 'fake-model' })
  model: string;

  @ApiProperty({ example: 'resume_analyze@v1' })
  promptVersion: string;

  @ApiPropertyOptional({ example: '550e8400-e29b-41d4-a716-446655440000' })
  requestId?: string;
}
