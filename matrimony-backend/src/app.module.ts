import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { ScheduleModule } from '@nestjs/schedule';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { ProfilesModule } from './profiles/profiles.module.js';
import { SearchModule } from './search/search.module.js';
import { InterestsModule } from './interests/interests.module.js';
import { MessagesModule } from './messages/messages.module.js';
import { NotificationsModule } from './notifications/notifications.module.js';
import { PaymentsModule } from './payments/payments.module.js';
import { AdminModule } from './admin/admin.module.js';
import { ShortlistsModule } from './shortlists/shortlists.module.js';
import { HoroscopeModule } from './horoscope/horoscope.module.js';
import { DashboardModule } from './dashboard/dashboard.module.js';
import { HelmetMiddleware } from './common/middleware/helmet.middleware.js';
import { RequestLoggerMiddleware } from './common/middleware/request-logger.middleware.js';

import { AppThrottlerGuard } from './common/guards/app-throttler.guard.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    // Apply ThrottlerGuard globally: 100 requests per 15 minutes per IP
    ThrottlerModule.forRoot([
      {
        ttl: 15 * 60 * 1000, // 15 minutes in milliseconds
        limit: 100, // 100 requests
      },
    ]),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        uri:
          configService.get<string>('MONGODB_URI') ||
          'mongodb://localhost:27017/matrimony',
      }),
      inject: [ConfigService],
    }),
    AuthModule,
    UsersModule,
    ProfilesModule,
    SearchModule,
    InterestsModule,
    MessagesModule,
    NotificationsModule,
    PaymentsModule,
    AdminModule,
    ShortlistsModule,
    HoroscopeModule,
    DashboardModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: AppThrottlerGuard,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    // Register Helmet security headers and Request Logger middlewares globally
    consumer.apply(HelmetMiddleware, RequestLoggerMiddleware).forRoutes('*');
  }
}
