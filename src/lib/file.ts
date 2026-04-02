import { access, mkdir, writeFile } from "fs/promises";
import path from "path";
import { prisma } from "./prisma";
import { FileData } from "@/types/socket";

export const saveMediaFile = async (file: File) => {
    const uploadDir = path.join(process.cwd(), 'data');

    try {
        await access(uploadDir);
    } catch {
        await mkdir(uploadDir, { recursive: true });
    }

    const media = await prisma.media.create({
        data: {
            originalName: file.name,
            size: file.size.toString(),
            ext: file.name.split('.').pop()!,
            mimeType: file.type
        }
    })

    const filePath = path.join(uploadDir, media.id)
    await writeFile(filePath, Buffer.from(await file.arrayBuffer()))
    return '/api/files/' + media.id
}

export async function saveMediaFileData(fileData: FileData) {
    const uploadDir = path.join(process.cwd(), 'data');

    try {
        await access(uploadDir);
    } catch {
        await mkdir(uploadDir, { recursive: true });
    }

    const media = await prisma.media.create({
        data: {
            originalName: fileData.fileName,
            size: fileData.size,
            ext: fileData.ext,
            mimeType: fileData.mimeType
        }
    })

    const filePath = path.join(uploadDir, media.id)
    await writeFile(filePath, Buffer.from(fileData.buffer))
    return '/api/files/' + media.id
}


export async function saveStatusFile(id: string, file: File) {

    const uploadDir = path.join(process.cwd(), 'data', 'status');

    try {
        await access(uploadDir);
    } catch {
        await mkdir(uploadDir, { recursive: true });
    }

    const filePath = path.join(uploadDir, id)
    await writeFile(filePath, Buffer.from(await file.arrayBuffer()))
    return '/api/files/status/' + id
}