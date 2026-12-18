import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ScheduledTaskService } from './scheduled-task.service.js';
import { Day } from './entities/day.entity.js';
import { ScheduledTask } from './entities/scheduled-task.entity.js';

describe('ScheduledTaskService', () => {
  let service: ScheduledTaskService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ScheduledTaskService,
        { provide: getRepositoryToken(Day), useValue: {} },
        { provide: getRepositoryToken(ScheduledTask), useValue: {} },
      ],
    }).compile();

    service = module.get<ScheduledTaskService>(ScheduledTaskService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
