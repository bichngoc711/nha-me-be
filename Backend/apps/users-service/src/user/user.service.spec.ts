import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { PasswordHasher } from '@nestjs/authentication';
import { UserService } from './user.service.js';
import { User } from './entities/user.entity.js';
import { ContactAccount } from './entities/contact-account.entity.js';
import { Setting } from './entities/setting.entity.js';
import { Note } from './entities/note.entity.js';
import { NoteContent } from './entities/note-content.entity.js';
import { ProfileImage } from './entities/profile-image.entity.js';
import { FamilyUser } from './entities/family-user.entity.js';

describe('UserService', () => {
  let service: UserService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        { provide: getRepositoryToken(User), useValue: {} },
        { provide: getRepositoryToken(ContactAccount), useValue: {} },
        { provide: getRepositoryToken(Setting), useValue: {} },
        { provide: getRepositoryToken(Note), useValue: {} },
        { provide: getRepositoryToken(NoteContent), useValue: {} },
        { provide: getRepositoryToken(ProfileImage), useValue: {} },
        { provide: getRepositoryToken(FamilyUser), useValue: {} },
        { provide: PasswordHasher, useValue: {} },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
