import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

const trimString = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.trim() : value;

const trimOptionalString = ({ value }: { value: unknown }): unknown => {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
};

export class AnalyzeResumeDto {
  @ApiPropertyOptional({
    maxLength: 120,
    nullable: true,
    example: 'Ada Lovelace',
  })
  @IsOptional()
  @Transform(trimOptionalString)
  @IsString()
  @MaxLength(120)
  candidateName?: string | null;

  @ApiProperty({
    minLength: 2,
    maxLength: 200,
    example: 'Senior Full-Stack Engineer',
  })
  @Transform(trimString)
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  targetRole: string;

  @ApiProperty({
    minLength: 20,
    maxLength: 20000,
    example:
      'Ada Lovelace has 6 years of experience building TypeScript, React, Node.js, NestJS, and PostgreSQL applications on AWS.',
  })
  @Transform(trimString)
  @IsString()
  @MinLength(20)
  @MaxLength(20000)
  resumeText: string;
}
