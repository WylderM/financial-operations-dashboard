import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { DashboardService } from './dashboard.service';

@ApiTags('dashboard')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('dashboard')
export class DashboardController {
  constructor(private dashboardService: DashboardService) {}

  @Get('overview')
  @ApiOperation({ summary: 'Get financial overview metrics' })
  getOverview(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.dashboardService.getOverview(startDate, endDate);
  }

  @Get('cash-flow')
  @ApiOperation({ summary: 'Get monthly cash flow for the last N months' })
  getCashFlow(@Query('months') months?: number) {
    return this.dashboardService.getCashFlow(months);
  }

  @Get('alerts')
  @ApiOperation({ summary: 'Get financial alerts (overdue, high-value pending)' })
  getAlerts() {
    return this.dashboardService.getAlerts();
  }
}
