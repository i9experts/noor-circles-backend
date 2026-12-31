import { Body, Controller, Get, Param, Put, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard }   from '../auth/guards/roles.guard';
import { Roles }        from '../auth/decorators/roles.decorator';
import { CurrentUser }  from '../auth/decorators/current-user.decorator';
import { UserDocument, UserRole } from '../user/user.schema';
import { CourseWorkbookService } from './course-workbook.service';
import { SaveWorkbookPageDto } from './course-workbook.dto';

/** A training's workbook: written activities that open lesson by lesson. Private to each murabbi. */
@Controller('course-workbook')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CourseWorkbookController {
  constructor(private readonly workbook: CourseWorkbookService) {}

  /** GET /course-workbook/:course — my workbook for this training (404 if it has none). */
  @Get(':course')
  @Roles(UserRole.MURABBI)
  mine(@CurrentUser() user: UserDocument, @Param('course') course: string) {
    return this.workbook.workbook(user._id.toString(), course);
  }

  /** PUT /course-workbook/:course/pages/:page — save my answers on one page. */
  @Put(':course/pages/:page')
  @Roles(UserRole.MURABBI)
  save(@CurrentUser() user: UserDocument, @Param('course') course: string, @Param('page') page: string, @Body() dto: SaveWorkbookPageDto) {
    return this.workbook.save(user._id.toString(), course, page, dto.answers);
  }
}
