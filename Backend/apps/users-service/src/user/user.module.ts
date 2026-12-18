import { forwardRef, Module } from '@nestjs/common';
import { UserService } from './user.service.js';
import { UserController } from './user.controller.js';
import { User } from './entities/user.entity.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Note } from './entities/note.entity.js';
import { ProfileImage } from './entities/profile-image.entity.js';
import { Role } from './entities/role.entity.js';
import { Setting } from './entities/setting.entity.js';
import { UserRole } from './entities/user-role.entity.js';
import { FamilyUser } from './entities/family-user.entity.js';
import { ScheduledTaskModule } from '../scheduled-task/scheduled-task.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { Family } from './entities/family.entity.js';
import { CloudinaryProvider } from './cloundinary/cloudinary.provider.js';
import { CloudinaryService } from './cloundinary/cloudinary.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Role,
      UserRole,
      Setting,
      Note,
      ProfileImage,
      FamilyUser,
      Family,
    ]),
    forwardRef(() => ScheduledTaskModule),
    forwardRef(() => AuthModule),
    forwardRef(() => AuthModule),
  ],
  controllers: [UserController],
  providers: [UserService, CloudinaryProvider, CloudinaryService],
  exports: [TypeOrmModule, UserService, CloudinaryProvider, CloudinaryService],
})
export class UserModule {}
