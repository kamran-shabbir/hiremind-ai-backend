import { Body, Controller, Headers, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { REQUEST_ID_HEADER } from '../../common/middleware/request-id.middleware';
import { AnalyzeResumeResponseDto } from './dto/analyze-resume-response.dto';
import { AnalyzeResumeDto } from './dto/analyze-resume.dto';
import { ResumesService } from './resumes.service';

@ApiTags('resumes')
@Controller('resumes')
export class ResumesController {
  constructor(private readonly resumesService: ResumesService) {}

  @Post('analyze')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Analyze resume text and extract summary, skills, and fit score' })
  @ApiOkResponse({ type: AnalyzeResumeResponseDto })
  analyze(
    @Body() dto: AnalyzeResumeDto,
    @Headers(REQUEST_ID_HEADER) requestId?: string,
  ): Promise<AnalyzeResumeResponseDto> {
    return this.resumesService.analyze(dto, requestId);
  }
}
