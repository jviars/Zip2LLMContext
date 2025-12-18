"use client"

import { Checkbox } from "@/components/ui/checkbox"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FolderOpen } from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { ProcessedFile } from "@/app/page"
import { getFileIcon } from "@/lib/file-icons"

type FileExplorerProps = {
  files: ProcessedFile[]
  onToggleFile: (index: number) => void
  onToggleAll: () => void
}

export function FileExplorer({ files, onToggleFile, onToggleAll }: FileExplorerProps) {
  const allSelected = files.every((f) => f.selected)

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="border-b bg-muted/30 flex flex-row items-center justify-between space-y-0 pb-4 flex-shrink-0">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <FolderOpen className="w-4 h-4" />
          File Explorer
          <span className="text-muted-foreground font-normal">
            ({files.filter((f) => f.selected).length}/{files.length})
          </span>
        </CardTitle>
        <Button variant="ghost" size="sm" onClick={onToggleAll} className="text-xs">
          {allSelected ? "Deselect All" : "Select All"}
        </Button>
      </CardHeader>
      <CardContent className="flex-1 p-0 overflow-hidden min-h-0">
        <ScrollArea className="h-full">
          <div className="p-2 space-y-1">
            {files.map((file, index) => {
              const FileIcon = getFileIcon(file.path)

              return (
                <div
                  key={file.path}
                  className={`
                  flex items-center gap-3 p-2 rounded-md cursor-pointer
                  transition-colors hover:bg-accent group
                  ${!file.selected ? "opacity-50" : ""}
                `}
                  onClick={() => onToggleFile(index)}
                >
                  <Checkbox
                    checked={file.selected}
                    onCheckedChange={() => onToggleFile(index)}
                    onClick={(e) => e.stopPropagation()}
                  />
                  <FileIcon className="w-4 h-4 flex-shrink-0" />
                  <span className="text-sm font-mono flex-1 truncate">{file.path}</span>
                  <span className="text-xs text-muted-foreground font-mono">{(file.size / 1024).toFixed(1)}KB</span>
                </div>
              )
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
