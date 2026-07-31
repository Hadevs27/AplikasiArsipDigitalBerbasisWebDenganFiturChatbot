import { v2 as cloudinary } from "cloudinary";
import { env } from "../src/lib/env";
import { randomUUID } from "node:crypto";

cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
  secure: true,
});

async function main() {
  const publicId = `${randomUUID()}.pdf`;
  const buffer = Buffer.from("%PDF-1.4\n%EOF\n");

  try {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "sipadu/dokumen",
          public_id: publicId,
          resource_type: "auto",
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      stream.end(buffer);
    });
    console.log("Upload success:", result);
  } catch (error) {
    console.error("Upload error:", error);
  }
}

main();
