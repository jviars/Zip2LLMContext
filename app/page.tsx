"use client"

import { useState } from "react"
import { DropZone } from "@/components/drop-zone"
import { GitHubImport } from "@/components/github-import"
import { WebsiteScraper } from "@/components/website-scraper"
import { FileExplorer } from "@/components/file-explorer"
import { StatsPanel } from "@/components/stats-panel"
import { ExportPanel } from "@/components/export-panel"
import { Header } from "@/components/header"
import { ModelSelector, type AIModel } from "@/components/model-selector"
import { Button } from "@/components/ui/button"
import { Upload, Github, Globe } from "lucide-react"

export type ProcessedFile = {
  path: string
  content: string
  size: number
  selected: boolean
}

export type OutputFormat = "markdown" | "xml"

type ImportMode = "upload" | "github" | "website"

export default function Home() {
  const [files, setFiles] = useState<ProcessedFile[]>([])
  const [format, setFormat] = useState<OutputFormat>("markdown")
  const [isProcessing, setIsProcessing] = useState(false)
  const [selectedModel, setSelectedModel] = useState<AIModel | null>(null)
  const [importMode, setImportMode] = useState<ImportMode>("upload")

  const handleFilesProcessed = (processedFiles: ProcessedFile[]) => {
    setFiles(processedFiles)
    setIsProcessing(false)
  }

  const handleProcessingStart = () => {
    setIsProcessing(true)
  }

  const toggleFile = (index: number) => {
    setFiles((prev) => prev.map((file, i) => (i === index ? { ...file, selected: !file.selected } : file)))
  }

  const toggleAll = () => {
    const allSelected = files.every((f) => f.selected)
    setFiles((prev) => prev.map((f) => ({ ...f, selected: !allSelected })))
  }

  const selectedFiles = files.filter((f) => f.selected)

  if (files.length === 0) {
    return (
      <div className="h-screen bg-background flex flex-col overflow-hidden">
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-3xl">
            <Header />

            <div className="flex flex-wrap gap-2 justify-center mt-8">
              <Button
                variant={importMode === "upload" ? "default" : "outline"}
                onClick={() => setImportMode("upload")}
                disabled={isProcessing}
              >
                <Upload className="mr-2 h-4 w-4" />
                Upload ZIP
              </Button>
              <Button
                variant={importMode === "github" ? "default" : "outline"}
                onClick={() => setImportMode("github")}
                disabled={isProcessing}
              >
                <Github className="mr-2 h-4 w-4" />
                GitHub
              </Button>
              <Button
                variant={importMode === "website" ? "default" : "outline"}
                onClick={() => setImportMode("website")}
                disabled={isProcessing}
              >
                <Globe className="mr-2 h-4 w-4" />
                Website
              </Button>
            </div>

            {importMode === "upload" && (
              <DropZone
                onFilesProcessed={handleFilesProcessed}
                onProcessingStart={handleProcessingStart}
                isProcessing={isProcessing}
              />
            )}
            {importMode === "github" && (
              <GitHubImport
                onFilesProcessed={handleFilesProcessed}
                onProcessingStart={handleProcessingStart}
                isProcessing={isProcessing}
              />
            )}
            {importMode === "website" && (
              <WebsiteScraper
                onFilesProcessed={handleFilesProcessed}
                onProcessingStart={handleProcessingStart}
                isProcessing={isProcessing}
              />
            )}
          </div>
        </div>
        <footer className="flex-shrink-0 py-4 text-center text-sm text-muted-foreground border-t border-gray-800">
          Made with ❤️ by Joshua Viars
        </footer>
      </div>
    )
  }

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-gray-950">
      <div className="flex-shrink-0 px-6 py-3 border-b border-gray-800 bg-gray-950 z-10">
        <Header showReset />
      </div>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-6 px-6 py-4 min-h-0">
        <div className="md:col-span-8 flex flex-col h-full bg-gray-900/30 rounded-xl border border-gray-800 overflow-hidden">
          <FileExplorer files={files} onToggleFile={toggleFile} onToggleAll={toggleAll} />
        </div>

        <div className="md:col-span-4 flex flex-col h-full gap-4 overflow-hidden">
          <div className="flex-1 overflow-y-auto min-h-0 space-y-4 pr-2 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-gray-900">
            <ModelSelector selectedModel={selectedModel} onModelSelect={setSelectedModel} />

            <StatsPanel
              files={selectedFiles}
              format={format}
              onFormatChange={setFormat}
              selectedModel={selectedModel}
            />
          </div>

          <div className="shrink-0 pt-2">
            <ExportPanel files={selectedFiles} format={format} />
          </div>
        </div>
      </div>
    </div>
  )
}
