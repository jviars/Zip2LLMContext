import {
  FileJson,
  FileCode,
  FileText,
  ImageIcon,
  FileType,
  Braces,
  Blocks,
  Database,
  Globe,
  Package,
  Settings,
  FileCode2,
} from "lucide-react"

export function getFileIcon(filePath: string) {
  const ext = filePath.split(".").pop()?.toLowerCase()

  const iconMap: Record<string, any> = {
    // JavaScript/TypeScript
    ts: FileCode2,
    tsx: FileCode2,
    js: FileCode,
    jsx: FileCode,
    mjs: FileCode,
    cjs: FileCode,

    // Web
    html: Globe,
    css: Braces,
    scss: Braces,
    sass: Braces,
    less: Braces,

    // Data
    json: FileJson,
    yaml: FileText,
    yml: FileText,
    toml: FileText,
    xml: Braces,

    // Python
    py: FileCode,
    pyc: FileCode,

    // Config
    env: Settings,
    config: Settings,
    conf: Settings,
    ini: Settings,

    // Documentation
    md: FileText,
    mdx: FileText,
    txt: FileText,
    rst: FileText,

    // Images
    png: ImageIcon,
    jpg: ImageIcon,
    jpeg: ImageIcon,
    gif: ImageIcon,
    svg: ImageIcon,
    ico: ImageIcon,
    webp: ImageIcon,

    // Build/Package
    lock: Package,
    sum: Package,

    // Database
    sql: Database,
    db: Database,
    sqlite: Database,

    // React/JSX special
    component: Blocks,
  }

  return iconMap[ext || ""] || FileType
}
