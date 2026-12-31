import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  Course, CourseAssignment, CourseAssignmentSchema, CourseLesson, CourseLessonSchema, CourseSchema,
  LessonProgress, LessonProgressSchema,
} from '../course/course.schema';
import { CourseWorkbookEntry, CourseWorkbookEntrySchema } from './course-workbook.schema';
import { CourseWorkbookService } from './course-workbook.service';
import { CourseWorkbookController } from './course-workbook.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: CourseWorkbookEntry.name, schema: CourseWorkbookEntrySchema },
      { name: Course.name,              schema: CourseSchema              },
      { name: CourseLesson.name,        schema: CourseLessonSchema        },
      { name: CourseAssignment.name,    schema: CourseAssignmentSchema    },
      { name: LessonProgress.name,      schema: LessonProgressSchema      },
    ]),
  ],
  controllers: [CourseWorkbookController],
  providers  : [CourseWorkbookService],
})
export class CourseWorkbookModule {}
