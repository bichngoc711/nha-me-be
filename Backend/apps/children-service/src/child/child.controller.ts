import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { ChildService } from './child.service.js';
import { CreateChildDto } from '../../../../libs/contracts/src/children-service/child/dto/create-child.dto.js';
import { UpdateChildDto } from '../../../../libs/contracts/src/children-service/child/dto/update-child.dto.js';
import { CHILDREN_SERVICE_PATTERNS } from '@app/contracts/children-service/children-service.patterns.js';

@Controller()
export class ChildController {
  constructor(private readonly childService: ChildService) {}

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.GET_CHILD_PROFILES })
  async getChildProfiles(@Payload() userID: string) {
    return this.childService.getChildProfiles(userID);
  }

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.GET_ONE_CHILD_INFOR })
  async getOneChildProfile(@Payload() childID: string) {
    return this.childService.getOneChildProfile(childID);
  }

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.CREATE_CHILD_PROFILES })
  async createChildProfiles(@Payload() createChildDto: CreateChildDto) {
    return this.childService.createChildProfiles(createChildDto);
  }

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.MODIFY_CHILD_PROFILES })
  async updateChildProfiles(
    @Payload()
    {
      childID,
      updateChildDto,
    }: {
      childID: string;
      updateChildDto: UpdateChildDto;
    },
  ) {
    return this.childService.updateChildProfiles(childID, updateChildDto);
  }

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.DELETE_CHILD_PROFILES })
  async deleteChildProfiles(@Payload() childID: string) {
    return this.childService.deleteChildProfiles(childID);
  }

  @MessagePattern({
    cmd: CHILDREN_SERVICE_PATTERNS.UPLOAD_CHILD_PROFILE_PICTURE,
  })
  async uploadChilProfilePicture(
    @Payload()
    { childID, imageFile }: { childID: string; imageFile: Express.Multer.File },
  ) {
    return this.childService.updateChildProfilePicture(childID, imageFile);
  }
}
