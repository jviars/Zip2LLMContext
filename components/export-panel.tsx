"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Copy, Download, Check, AlertCircle } from "lucide-react"
import { generateOutput } from "@/lib/output-generator"
import type { ProcessedFile, OutputFormat } from "@/app/page"

type ExportPanelProps = {
  files: ProcessedFile[]
  format: OutputFormat
}

export function ExportPanel({ files, format }: ExportPanelProps) {
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleCopy = async () => {
    setError(null)

    try {
      if (files.length === 0) {
        setError("No files to copy. Please process a ZIP file first.")
        return
      }

      const output = generateOutput(files, format)

      if (!output || output.trim().length === 0) {
        setError("Generated output is empty. Please check your file selection.")
        return
      }

      if (!navigator.clipboard) {
        throw new Error("Clipboard API not available. Please use download instead.")
      }

      await navigator.clipboard.writeText(output)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error("Clipboard error:", err)

      let errorMessage = "Failed to copy to clipboard. Please try downloading instead."

      if (err instanceof Error) {
        if (err.message.includes("not available")) {
          errorMessage = err.message
        } else if (err.name === "NotAllowedError") {
          errorMessage = "Clipboard access denied. Please check browser permissions."
        }
      }

      setError(errorMessage)
    }
  }

  const handleDownload = () => {
    setError(null)

    try {
      if (files.length === 0) {
        setError("No files to download. Please process a ZIP file first.")
        return
      }

      const output = generateOutput(files, format)

      if (!output || output.trim().length === 0) {
        setError("Generated output is empty. Please check your file selection.")
        return
      }

      const blob = new Blob([output], { type: "text/plain" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `ai-context-${Date.now()}.txt`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)

      setTimeout(() => {
        URL.revokeObjectURL(url)
      }, 100)
    } catch (err) {
      console.error("Download error:", err)
      setError("Failed to download file. Please try again.")
    }
  }

  const hasFiles = files.length > 0

  return (
    <Card>
      <CardContent className="pt-4 space-y-2">
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-xs">{error}</AlertDescription>
          </Alert>
        )}

        <Button className="w-full" size="default" onClick={handleCopy} disabled={!hasFiles || copied}>
          {copied ? (
            <>
              <Check className="w-4 h-4 mr-2" />
              Copied!
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 mr-2" />
              Copy to Clipboard
            </>
          )}
        </Button>

        <Button
          className="w-full bg-transparent"
          variant="outline"
          size="default"
          onClick={handleDownload}
          disabled={!hasFiles}
        >
          <Download className="w-4 h-4 mr-2" />
          Download .txt
        </Button>

        <p className="text-xs text-center text-muted-foreground pt-1">Ready to paste into your favorite AI model</p>
      </CardContent>
    </Card>
  )
}
