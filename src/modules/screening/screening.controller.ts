import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { RankCandidatesDto } from './dto/rank-candidates.dto';
import {
  ScreeningRunResponseDto,
  ScreeningRunsListResponseDto,
} from './dto/screening-response.dto';
import { ScreeningService } from './screening.service';

@ApiTags('screening')
@Controller('screening')
export class ScreeningController {
  constructor(private readonly screeningService: ScreeningService) {}

  @Post('rank')
  @ApiCreatedResponse({ type: ScreeningRunResponseDto })
  rankCandidates(@Body() dto: RankCandidatesDto): Promise<ScreeningRunResponseDto> {
    return this.screeningService.rankCandidates(dto);
  }

  @Get('runs')
  @ApiOkResponse({ type: ScreeningRunsListResponseDto })
  listRuns(): ScreeningRunsListResponseDto {
    return this.screeningService.listRuns();
  }
}
