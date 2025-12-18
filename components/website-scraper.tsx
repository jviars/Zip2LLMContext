"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Globe, Loader2, AlertCircle } from "lucide-react"
import type { ProcessedFile } from "@/app/page"

type WebsiteScraperProps = {
  onFilesProcessed: (files: ProcessedFile[]) => void
  onProcessingStart: () => void
  isProcessing: boolean
}

export function WebsiteScraper({ onFilesProcessed, onProcessingStart, isProcessing }: WebsiteScraperProps) {
  const [url, setUrl] = useState("")
  const [error, setError] = useState<string | null>(null)

  const handleScrape = async () => {
    if (!url.trim()) {
      setError("Please enter a valid URL")
      return
    }

    setError(null)
    onProcessingStart()

    try {
      const response = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to scrape website")
      }

      const data = await response.json()

      const file: ProcessedFile = {
        path: `website_${new URL(url).hostname}_${Date.now()}.txt`,
        content: `SOURCE: ${url}\nTITLE: ${data.title}\n\n${data.content}`,
        size: data.content.length,
        selected: true,
      }

      onFilesProcessed([file])
      setUrl("")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to scrape website")
      onFilesProcessed([])
    }
  }

  return (
    <div className="space-y-4 mt-8">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card className="border-2 border-border">
        <div className="p-8 md:p-10 space-y-6">
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="p-4 rounded-full bg-primary/10">
              <Globe className="w-8 h-8 text-primary" />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-semibold">Scrape Website</h2>
              <p className="text-sm text-muted-foreground max-w-md text-pretty">
                Extract text content from any webpage
              </p>
            </div>
          </div>

          <div className="space-y-4 max-w-md mx-auto">
            <div className="space-y-2">
              <Label htmlFor="website-url">Website URL</Label>
              <Input
                id="website-url"
                type="url"
                placeholder="https://example.com/article"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !isProcessing && handleScrape()}
                disabled={isProcessing}
              />
            </div>

            <Button onClick={handleScrape} disabled={isProcessing || !url.trim()} className="w-full" size="lg">
              {isProcessing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Scraping...
                </>
              ) : (
                <>
                  <Globe className="mr-2 h-4 w-4" />
                  Scrape Website
                </>
              )}
            </Button>

            <p className="text-xs text-muted-foreground text-center text-balance">
              Extracts main article content, removing navigation, ads, and other clutter
            </p>
          </div>
        </div>
      </Card>
    </div>
  )
}
