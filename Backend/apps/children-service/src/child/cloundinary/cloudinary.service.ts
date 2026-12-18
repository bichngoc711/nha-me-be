import { Injectable } from '@nestjs/common';
import {
  v2 as cloudinary,
  UploadApiErrorResponse,
  UploadApiResponse,
} from 'cloudinary';
import { createReadStream } from 'streamifier';

type CloudinaryResponse = UploadApiErrorResponse | UploadApiResponse;

@Injectable()
export class CloudinaryService {
  uploadFileToCloudinary(
    file: Express.Multer.File,
  ): Promise<CloudinaryResponse> {
    return new Promise<CloudinaryResponse>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        (error, result) => {
          if (error) return reject(error);

          resolve(result!);
        },
      );

      createReadStream(Buffer.from(file.buffer)).pipe(uploadStream);
    });
  }

  async deleteFileInCloudinary(imagePublicID: string) {
    await cloudinary.uploader.destroy(imagePublicID);
  }
}
