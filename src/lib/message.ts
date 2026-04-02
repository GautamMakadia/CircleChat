import sharp from 'sharp';
import path, { resolve } from 'path';
import fs, { writeFile } from 'fs/promises';

import ffmpeg from "fluent-ffmpeg";
import Stream from 'stream';
import { spawn } from 'child_process';
import { generateVideoThumbnail } from '../../test';


const THUMB_DIR = path.join(process.cwd(), 'data', 'thumbs');

// Ensure thumb directory exists
const ensureThumbDir = async () => {
    try {
        await fs.access(THUMB_DIR);
    } catch {
        await fs.mkdir(THUMB_DIR, { recursive: true });
    }
};

export async function generateThumbnail(fileId: string, fileBuffer: Buffer, mimeType: string): Promise<string | null> {
    await ensureThumbDir();

    const thumbFilename = `${fileId}`;
    const thumbPath = path.join(THUMB_DIR, thumbFilename);
    const thumbPublicUrl = `/api/files/thumbs/${thumbFilename}`;

    try {
        if (mimeType.includes('image')) {
            await sharp(fileBuffer)
                .resize(null, null, { fit: 'contain' })
                .jpeg({ quality: 50 })
                .toFile(thumbPath);
            return thumbPublicUrl;
        } else if (mimeType.includes('video')) {
            const thumb = await generateVideoThumbnail(fileBuffer)

            await writeFile(thumbPath, Buffer.from(thumb as ArrayBuffer))
            return thumbPublicUrl
        }

        // 3. Audio / Docs -> No Thumbnail
        return null;

    } catch (error) {
        console.error("Thumbnail generation generic error:", error);
        return null;
    }
}

