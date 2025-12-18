"use client"

import type React from "react"
import { useCallback, useState } from "react"
import { Upload, Loader2, AlertCircle } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { processZipFile, ZipProcessingError } from "@/lib/zip-processor"
import type { ProcessedFile } from "@/app/page"

type DropZoneProps = {
  onFilesProcessed: (files: ProcessedFile[]) => void
  onProcessingStart: () => void
  isProcessing: boolean
}

export function DropZone({ onFilesProcessed, onProcessingStart, isProcessing }: DropZoneProps) {
  const [error, setError] = useState<string | null>(null)

  const handleFile = useCallback(
    async (file: File) => {
      setError(null)

      if (!file.name.toLowerCase().endsWith(".zip")) {
        setError("Please upload a .zip file")
        return
      }

      onProcessingStart()

      try {
        const processedFiles = await processZipFile(file)
        onFilesProcessed(processedFiles)
      } catch (error) {
        console.error("ZIP processing error:", error)

        let errorMessage = "Failed to process ZIP file. Please try again."

        if (error instanceof ZipProcessingError) {
          errorMessage = error.message
        } else if (error instanceof Error) {
          errorMessage = error.message
        }

        setError(errorMessage)
        onFilesProcessed([]) // Reset to allow retry
      }
    },
    [onFilesProcessed, onProcessingStart],
  )

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      e.currentTarget.classList.remove("border-primary", "bg-primary/5")

      if (e.dataTransfer.files.length > 0) {
        handleFile(e.dataTransfer.files[0])
      }
    },
    [handleFile],
  )

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.currentTarget.classList.add("border-primary", "bg-primary/5")
  }

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.currentTarget.classList.remove("border-primary", "bg-primary/5")
  }

  return (
    <div className="space-y-4 mt-8">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card
        className="border-2 border-dashed border-border hover:border-primary transition-colors cursor-pointer"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => !isProcessing && document.getElementById("file-input")?.click()}
      >
        <div className="p-12 md:p-16 flex flex-col items-center justify-center text-center space-y-4">
          {isProcessing ? (
            <>
              <Loader2 className="w-12 h-12 text-primary animate-spin" />
              <div className="space-y-2">
                <p className="text-lg font-medium">Processing ZIP file...</p>
                <p className="text-sm text-muted-foreground">Extracting and filtering files</p>
              </div>
            </>
          ) : (
            <>
              <div className="p-4 rounded-full bg-primary/10">
                <Upload className="w-8 h-8 text-primary" />
              </div>
              <div className="space-y-2">
                <p className="text-xl font-semibold">Drop your project ZIP here</p>
                <p className="text-sm text-muted-foreground max-w-md text-pretty">
                  Automatically filters node_modules, .git, binaries, and other common excludes
                </p>
              </div>
              <p className="text-xs text-muted-foreground">or click to browse files</p>
            </>
          )}

          <input
            id="file-input"
            type="file"
            accept=".zip"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
        </div>
      </Card>
    </div>
  )
}
