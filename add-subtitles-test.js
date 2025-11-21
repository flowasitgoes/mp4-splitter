import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const inputDir = path.join(__dirname, 'test');  // 改為 test 資料夾
const outputDir = path.join(__dirname, 'test-subtitled');  // 改為 test-subtitled 資料夾
await fs.ensureDir(outputDir);

const files = await fs.readdir(inputDir);
const mp4Files = files.filter(f => f.endsWith('.mp4'));

for (const file of mp4Files) {
  try {
    const base = path.parse(file).name;
    const inputPath = path.join(inputDir, file);
    const srtPath = path.join(__dirname, `${base}.srt`);
    const outputPath = path.join(outputDir, `${base}_subtitled.mp4`);

    console.log(`🎙️ 處理 ${file} → 辨識字幕...`);

    // 使用 large-v3 模型，並添加更多參數提高準確度
    execSync(`whisper "${inputPath}" \
      --model large-v3 \
      --language zh \
      --task transcribe \
      --output_format srt \
      --output_dir "${__dirname}" \
      --initial_prompt "這是一個台灣的影片，包含台灣口語用詞如「姐接」、「阿公」等" \
      --temperature 0.0`);

    // 🔥 使用 ffmpeg 將字幕燒入影片
    console.log(`🔥 加入字幕到 ${outputPath}`);
    execSync(`ffmpeg -i "${inputPath}" -vf "subtitles='${srtPath}'" "${outputPath}"`);

    // ✅ 清理 srt
    await fs.remove(srtPath);
    console.log(`✅ 完成：${outputPath}`);
  } catch (err) {
    console.error(`❌ ${file} 發生錯誤：`, err.message);
  }
}

console.log('🎉 所有影片處理完成'); 