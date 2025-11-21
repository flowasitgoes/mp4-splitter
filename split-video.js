import ffmpeg from 'fluent-ffmpeg';
import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const inputFile = 'laugh.mp4';
const outputDir = './output-28s';
const segmentLength = 28; // 每段影片長度（秒），你可改成30～60的範圍

// 建立輸出資料夾
await fs.ensureDir(outputDir);

// 先取得影片總長度
ffmpeg.ffprobe(inputFile, (err, metadata) => {
  if (err) {
    console.error('無法取得影片資訊:', err);
    return;
  }

  const duration = metadata.format.duration;
  const totalSegments = Math.ceil(duration / segmentLength);

  console.log(`影片長度為 ${duration} 秒，將分成 ${totalSegments} 段，每段 ${segmentLength} 秒`);

  let segmentIndex = 0;

  function splitNextSegment() {
    if (segmentIndex >= totalSegments) {
      console.log('分割完成！');
      return;
    }

    const startTime = segmentIndex * segmentLength;
    const outputFile = path.join(outputDir, `segment_${segmentIndex + 1}.mp4`);

    ffmpeg(inputFile)
      .setStartTime(startTime)
      .setDuration(segmentLength)
      .output(outputFile)
      .on('end', () => {
        console.log(`輸出段落：${outputFile}`);
        segmentIndex++;
        splitNextSegment(); // 遞迴處理下一段
      })
      .on('error', (err) => {
        console.error('分割錯誤:', err);
      })
      .run();
  }

  splitNextSegment();
});
