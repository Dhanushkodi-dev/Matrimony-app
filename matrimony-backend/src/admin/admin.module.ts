import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from '../users/schemas/user.schema.js';
import { Profile, ProfileSchema } from '../profiles/schemas/profile.schema.js';
import { Interest, InterestSchema } from '../interests/schemas/interest.schema.js';
import { Report, ReportSchema } from './schemas/report.schema.js';
import { AuditLog, AuditLogSchema } from './schemas/audit-log.schema.js';
import { AdminService } from './admin.service.js';
import { AdminController, ReportsController } from './admin.controller.js';
import { NotificationsModule } from '../notifications/notifications.module.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Profile.name, schema: ProfileSchema },
      { name: Interest.name, schema: InterestSchema },
      { name: Report.name, schema: ReportSchema },
      { name: AuditLog.name, schema: AuditLogSchema },
    ]),
    NotificationsModule,
  ],
  controllers: [AdminController, ReportsController],
  providers: [AdminService],
  exports: [AdminService, MongooseModule],
})
export class AdminModule {}
