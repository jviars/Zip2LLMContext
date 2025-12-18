import JSZip from "jszip"
import type { ProcessedFile } from "@/app/page"

const IGNORE_DIRS = [
  "node_modules",
  ".git",
  ".venv",
  "venv",
  "__pycache__",
  "dist",
  "build",
  ".idea",
  ".vscode",
  "target",
  "bin",
  "obj",
  ".next",
  "coverage",
  ".nuxt",
  ".cache",
  "out",
]

const IGNORE_EXTS = [
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".ico",
  ".svg",
  ".exe",
  ".dll",
  ".so",
  ".dylib",
  ".class",
  ".jar",
  ".zip",
  ".tar",
  ".gz",
  ".rar",
  ".pdf",
  ".doc",
  ".docx",
  ".lock",
  ".woff",
  ".woff2",
  ".ttf",
  ".eot",
  ".otf",
  ".mp3",
  ".mp4",
  ".wav",
  ".avi",
  ".mov",
  ".webp",
  ".avif",
]

const IGNORE_FILES = ["package-lock.json", "yarn.lock", "pnpm-lock.yaml", "composer.lock", "Cargo.lock", "Gemfile.lock"]

function shouldIgnoreFile(path: string): boolean {
  // Check if path contains ignored directories
  if (IGNORE_DIRS.some((dir) => path.includes(`/${dir}/`) || path.startsWith(`${dir}/`))) {
    return true
  }

  // Check file extension
  if (IGNORE_EXTS.some((ext) => path.toLowerCase().endsWith(ext))) {
    return true
  }

  // Check specific filenames
  const filename = path.split("/").pop() || ""
  if (IGNORE_FILES.includes(filename)) {
    return true
  }

  return false
}

function isBinaryContent(content: string): boolean {
  // Check for null bytes (common in binary files)
  return content.includes("\0")
}

export class ZipProcessingError extends Error {
  constructor(
    message: string,
    public originalError?: unknown,
  ) {
    super(message)
    this.name = "ZipProcessingError"
  }
}

export async function processZipFile(file: File): Promise<ProcessedFile[]> {
  if (!file.name.toLowerCase().endsWith(".zip")) {
    throw new ZipProcessingError("Invalid file type. Please upload a .zip file.")
  }

  // Check file size (limit to 500MB)
  const MAX_SIZE = 500 * 1024 * 1024
  if (file.size > MAX_SIZE) {
    throw new ZipProcessingError(`File too large. Maximum size is ${MAX_SIZE / 1024 / 1024}MB.`)
  }

  if (file.size === 0) {
    throw new ZipProcessingError("File is empty. Please upload a valid ZIP file.")
  }

  let zip: JSZip
  try {
    zip = await JSZip.loadAsync(file)
  } catch (error) {
    throw new ZipProcessingError("Failed to read ZIP file. The file may be corrupted or password-protected.", error)
  }

  const processedFiles: ProcessedFile[] = []
  const entries = Object.keys(zip.files).sort()

  if (entries.length === 0) {
    throw new ZipProcessingError("ZIP file contains no files.")
  }

  let processedCount = 0
  let errorCount = 0

  for (const filename of entries) {
    const entry = zip.files[filename]

    if (entry.dir) continue
    if (shouldIgnoreFile(filename)) continue

    try {
      const content = await entry.async("string")

      if (isBinaryContent(content)) continue

      if (content.length > 10 * 1024 * 1024) {
        console.warn(`Skipping large file ${filename}: ${content.length} bytes`)
        continue
      }

      processedFiles.push({
        path: filename,
        content,
        size: content.length,
        selected: true,
      })
      processedCount++
    } catch (error) {
      errorCount++
      console.warn(`Error reading file ${filename}:`, error)
      // Continue processing other files
      continue
    }
  }

  if (processedFiles.length === 0) {
    if (errorCount > 0) {
      throw new ZipProcessingError(`No valid text files found. ${errorCount} files had errors.`)
    }
    throw new ZipProcessingError("No valid text files found. The ZIP may only contain binaries or ignored files.")
  }

  console.log(`Successfully processed ${processedCount} files with ${errorCount} errors`)

  return processedFiles
}

export { shouldIgnoreFile as shouldExcludeFile }
