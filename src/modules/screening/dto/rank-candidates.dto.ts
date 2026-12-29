import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsNotEmpty,
  IsString,
  MinLength,
  ValidateNested,
} from 'class-validator';

const trimString = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.trim() : value;

const trimStringArray = ({ value }: { value: unknown }): unknown =>
  Array.isArray(value) ? value.map((item) => (typeof item === 'string' ? item.trim() : item)) : value;

export class CandidateInputDto {
  @ApiProperty({ example: 'cand-1', minLength: 1 })
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  id: string;

  @ApiProperty({ example: 'Ada Lovelace', minLength: 1 })
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: 'Senior Python and FastAPI engineer with PostgreSQL and Docker experience.',
    minLength: 20,
  })
  @Transform(trimString)
  @IsString()
  @MinLength(20)
  resumeText: string;
}

export class RankCandidatesDto {
  @ApiProperty({ example: 'Senior Backend Engineer', minLength: 2 })
  @Transform(trimString)
  @IsString()
  @MinLength(2)
  jobTitle: string;

  @ApiProperty({ type: [String], minItems: 1, example: ['Python', 'FastAPI', 'PostgreSQL'] })
  @Transform(trimStringArray)
  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  requiredSkills: string[];

  @ApiProperty({ type: [CandidateInputDto], minItems: 1, maxItems: 20 })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => CandidateInputDto)
  candidates: CandidateInputDto[];
}
