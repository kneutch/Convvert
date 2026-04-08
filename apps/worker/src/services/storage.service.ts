import { Injectable, Logger } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly uploadsDir = path.join(process.cwd(), 'uploads');

  constructor() {
    if (!fs.existsSync(this.uploadsDir)) {
      fs.mkdirSync(this.uploadsDir, { recursive: true });
    }
  }

  readFile(key: string): Buffer {
    const filePath = path.join(this.uploadsDir, key);
    return fs.readFileSync(filePath);
  }

  writeFile(key: string, content: string | Buffer): void {
    const filePath = path.join(this.uploadsDir, key);
    fs.writeFileSync(filePath, content);
    this.logger.log(`Written file: ${key}`);
  }

  fileExists(key: string): boolean {
    return fs.existsSync(path.join(this.uploadsDir, key));
  }
}
