import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Shortlist, ShortlistSchema } from './schemas/shortlist.schema.js';
import { ShortlistsService } from './shortlists.service.js';
import { ShortlistsController } from './shortlists.controller.js';
import { Profile, ProfileSchema } from '../profiles/schemas/profile.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Shortlist.name, schema: ShortlistSchema },
      { name: Profile.name, schema: ProfileSchema },
    ]),
  ],
  controllers: [ShortlistsController],
  providers: [ShortlistsService],
  exports: [ShortlistsService],
})
export class ShortlistsModule {}
