import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DashboardController } from './dashboard.controller.js';
import { DashboardService } from './dashboard.service.js';
import { Profile, ProfileSchema } from '../profiles/schemas/profile.schema.js';
import { Interest, InterestSchema } from '../interests/schemas/interest.schema.js';
import { Shortlist, ShortlistSchema } from '../shortlists/schemas/shortlist.schema.js';
import { Message, MessageSchema } from '../messages/schemas/message.schema.js';
import { Notification, NotificationSchema } from '../notifications/schemas/notification.schema.js';
import { ProfilesModule } from '../profiles/profiles.module.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Profile.name, schema: ProfileSchema },
      { name: Interest.name, schema: InterestSchema },
      { name: Shortlist.name, schema: ShortlistSchema },
      { name: Message.name, schema: MessageSchema },
      { name: Notification.name, schema: NotificationSchema },
    ]),
    ProfilesModule,
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
  exports: [DashboardService],
})
export class DashboardModule {}
