import { spawn } from "child_process";

const targetTimestamp = '00:00:05'; // Time mark for the thumbnail (e.g., 5 seconds in)
const outputFormat = 'image2'; // Output format, e.g., 'mjpeg' or 'image2' for an image
const outputCodec = 'mjpeg'; // Use motion JPEG codec for single frame output
const quality = '5';

export function generateVideoThumbnail(buffer) {
    return new Promise((resolve, reject)=>{
        const ffmpegArgs = [
            '-ss', targetTimestamp,            // Seek to a specific time (efficient if used early)
            '-i', 'pipe:3',             // Read input from file descriptor 3 (pipe:3)
            '-vframes', '1',            // Capture only one frame
            '-q:v', quality,            // Set video quality
            '-f', outputFormat,         // Output format
            '-vcodec', outputCodec,     // Output codec
            'pipe:1'                    // Output to stdout (pipe:1)
        ];

        const ffmpegProcess = spawn('ffmpeg', ffmpegArgs, {
            stdio: ['inherit', 'pipe', 'inherit', 'pipe'] // stdin, stdout, stderr, extra pipe
        });

        const thumbnailChunks = [];

        // Collect the thumbnail data from stdout
        ffmpegProcess.stdout.on('data', (chunk) => {
            thumbnailChunks.push(chunk);
        });

        // Handle errors
        ffmpegProcess.on('error', (err) => {
            reject(err);
        });

        // Resolve with the complete buffer on close
        ffmpegProcess.on('close', (code) => {
            if (code === 0) {
                resolve(Buffer.concat(thumbnailChunks));
            } else {
                reject(new Error(`FFmpeg process exited with code ${code}`));
            }
        });

        // Write the video buffer to the extra pipe (fd 3)
        ffmpegProcess.stdio[3]?.write(buffer);
        ffmpegProcess.stdio[3]?.end();
    })
}

