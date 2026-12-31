import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';

import { AuthModule } from './auth/auth.module';
import { UsersModule } from './user/user.module';
import { MailModule } from './mail/mail.module';
import { AdminModule } from './admin/admin.module';
import { MurabbiModule } from './murabbi/murabbi.module';
import { AttendanceModule } from './attendance/attendance.module';
import { TrainingNestModule } from './training/training.module';
import { LessonModule } from './lesson/lesson.module';
import { ReportModule }      from './report/report.module';
import { IncentiveModule }   from './incentive/incentive.module';
import { PerformanceModule } from './performance/performance.module';
import { SessionsModule }    from './sessions/sessions.module';
import { ParentModule }        from './parent/parent.module';
import { NotificationModule }  from './notification/notification.module';
import { AnnouncementModule }  from './announcement/announcement.module';
import { LiveSessionModule }   from './live-session/live-session.module';
import { UploadModule }        from './upload/upload.module';
import { HealthModule }        from './health/health.module';
import { InterestModule }      from './interest/interest.module';
import { ContributionModule }  from './contribution/contribution.module';
import { EngagementModule }    from './engagement/engagement.module';
import { RewardsModule }       from './rewards/rewards.module';
import { SyllabusModule }      from './syllabus/syllabus.module';
import { CourseModule }        from './course/course.module';
import { ParentCourseModule }  from './parent-course/parent-course.module';
import { AccountModule }       from './account/account.module';
import { EmailModule }         from './email/email.module';
import { InsightsModule }      from './insights/insights.module';
import { ClusterModule }       from './cluster/cluster.module';
import { MarketplaceModule }   from './marketplace/marketplace.module';
import { ParentRatingModule }  from './parent-rating/parent-rating.module';
import { PlacesModule }        from './places/places.module';
import { MurabbiProfileModule } from './murabbi-profile/murabbi-profile.module';
import { FounderModule }       from './founder/founder.module';
import { JournalModule }       from './journal/journal.module';
import { HostModule }          from './host/host.module';
import { RegisterModule }      from './register/register.module';
import { ParentJournalModule } from './parent-journal/parent-journal.module';
import { CourseWorkbookModule } from './course-workbook/course-workbook.module';

@Module({
  imports: [
    // ── Config (.env) ──────────────────────────────────────────────────────────
    ConfigModule.forRoot({ isGlobal: true }),

    // ── MongoDB ────────────────────────────────────────────────────────────────
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.getOrThrow<string>('MONGODB_URI'),
      }),
    }),

    // ── Rate Limiting: 100 req / 60 sec / IP ───────────────────────────────────
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),

    // ── Feature Modules ────────────────────────────────────────────────────────
    AuthModule,
    UsersModule,
    MailModule,
    AdminModule,
    MurabbiModule,
    AttendanceModule,
    TrainingNestModule,
    LessonModule,
    ReportModule,
    IncentiveModule,
    PerformanceModule,
    SessionsModule,
    ParentModule,
    NotificationModule,
    AnnouncementModule,
    LiveSessionModule,
    UploadModule,
    HealthModule,
    InterestModule,
    ContributionModule,
    EngagementModule,
    RewardsModule,
    SyllabusModule,
    CourseModule,
    ParentCourseModule,
    AccountModule,
    EmailModule,
    InsightsModule,
    ClusterModule,
    MarketplaceModule,
    ParentRatingModule,
    PlacesModule,
    MurabbiProfileModule,
    FounderModule,
    JournalModule,
    HostModule,
    RegisterModule,
    ParentJournalModule,
    CourseWorkbookModule,
  ],
  providers: [
    // Apply rate limiting globally
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
