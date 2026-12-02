import { v2 as cloudinary } from 'cloudinary';

// อัปโหลดรูปจาก buffer (multer memoryStorage) ขึ้น Cloudinary แล้วคืนค่า URL
export function uploadImageBuffer(buffer, folder = 'toilets') {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder, resource_type: 'image' }, (err, result) =>
        err ? reject(err) : resolve(result.secure_url)
      )
      .end(buffer);
  });
}