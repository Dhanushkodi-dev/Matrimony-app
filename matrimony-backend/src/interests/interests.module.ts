import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Interest, InterestSchema } from './schemas/interest.schema.js';
import { Match, MatchSchema } from '../messages/schemas/match.schema.js';
import { Profile, ProfileSchema } from '../profiles/schemas/profile.schema.js';
import { User, UserSchema } from '../users/schemas/user.schema.js';
import { InterestsService } from './interests.service.js';
import { InterestsController } from './interests.controller.js';
import { NotificationsModule } from '../notifications/notifications.module.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Interest.name, schema: InterestSchema },
      { name: Match.name, schema: MatchSchema },
      { name: Profile.name, schema: ProfileSchema },
      { name: User.name, schema: UserSchema },
    ]),
    NotificationsModule,
  ],
  controllers: [InterestsController],
  providers: [InterestsService],
  exports: [InterestsService, MongooseModule],
})
export class InterestsModule {}
