"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Github, Loader2, AlertCircle, Info } from "lucide-react"
import type { ProcessedFile } from "@/app/page"
import { shouldExcludeFile } from "@/lib/zip-processor"

type GitHubImportProps = {
  onFilesProcessed: (files: ProcessedFile[]) => void
  onProcessingStart: () => void
  isProcessing: boolean
}

export function GitHubImport({ onFilesProcessed, onProcessingStart, isProcessing }: GitHubImportProps) {
  const [repoUrl, setRepoUrl] = useState("")
  const [token, setToken] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)

  const parseGitHubUrl = (url: string): { owner: string; repo: string } | null => {
    try {
      // Handle various GitHub URL formats
      // https://github.com/owner/repo
      // github.com/owner/repo
      // owner/repo
      const urlPattern = /(?:https?:\/\/)?(?:www\.)?github\.com\/([^/]+)\/([^/]+)/
      const shortPattern = /^([^/]+)\/([^/]+)$/

      let match = url.match(urlPattern)
      if (match) {
        return { owner: match[1], repo: match[2].replace(/\.git$/, "") }
      }

      match = url.match(shortPattern)
      if (match) {
        return { owner: match[1], repo: match[2].replace(/\.git$/, "") }
      }

      return null
    } catch {
      return null
    }
  }

  const fetchRepoTree = async (owner: string, repo: string, branch = "main") => {
    const url = `https://api.github.com/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`
    const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {}

    const res = await fetch(url, { headers })

    if (!res.ok) {
      if (res.status === 404) {
        // Try 'master' branch if 'main' fails
        if (branch === "main") {
          return fetchRepoTree(owner, repo, "master")
        }
        throw new Error("Repository not found. Check the URL or try adding a GitHub token for private repos.")
      }
      if (res.status === 403) {
        throw new Error("Rate limit exceeded. Please add a GitHub token to increase your rate limit.")
      }
      throw new Error(`GitHub API error: ${res.statusText}`)
    }

    const data = await res.json()

    if (!data.tree) {
      throw new Error("Invalid repository tree response")
    }

    // Filter only files (blobs), not folders
    return data.tree.filter((node: any) => node.type === "blob")
  }

  const fetchRawFile = async (owner: string, repo: string, path: string): Promise<string> => {
    const url = `https://api.github.com/repos/${owner}/${repo}/contents/${path}`
    const headers: HeadersInit = {
      Accept: "application/vnd.github.raw",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    }

    const res = await fetch(url, { headers })

    if (!res.ok) {
      throw new Error(`Failed to fetch file: ${path}`)
    }

    return await res.text()
  }

  const handleImport = async () => {
    setError(null)
    setInfo(null)

    if (!repoUrl.trim()) {
      setError("Please enter a GitHub repository URL")
      return
    }

    const parsed = parseGitHubUrl(repoUrl)
    if (!parsed) {
      setError('Invalid GitHub URL. Use format: "owner/repo" or "https://github.com/owner/repo"')
      return
    }

    onProcessingStart()

    try {
      setInfo("Fetching repository tree...")
      const tree = await fetchRepoTree(parsed.owner, parsed.repo)

      // Filter out excluded files
      const filteredTree = tree.filter((node: any) => !shouldExcludeFile(node.path))

      if (filteredTree.length === 0) {
        throw new Error("No files found after filtering. The repository might be empty or all files were excluded.")
      }

      setInfo(`Found ${filteredTree.length} files. Fetching contents...`)

      // Fetch file contents in parallel (with rate limiting)
      const batchSize = 10 // Fetch 10 files at a time to avoid rate limits
      const processedFiles: ProcessedFile[] = []

      for (let i = 0; i < filteredTree.length; i += batchSize) {
        const batch = filteredTree.slice(i, i + batchSize)

        const batchResults = await Promise.allSettled(
          batch.map(async (node: any) => {
            try {
              const content = await fetchRawFile(parsed.owner, parsed.repo, node.path)
              return {
                path: node.path,
                content,
                size: node.size || new Blob([content]).size,
                selected: true,
              }
            } catch (error) {
              console.warn(`Failed to fetch ${node.path}:`, error)
              return null
            }
          }),
        )

        // Add successfully fetched files
        batchResults.forEach((result) => {
          if (result.status === "fulfilled" && result.value) {
            processedFiles.push(result.value)
          }
        })

        // Update progress
        setInfo(`Fetched ${Math.min(i + batchSize, filteredTree.length)} of ${filteredTree.length} files...`)
      }

      if (processedFiles.length === 0) {
        throw new Error("Failed to fetch any file contents. Please check your token or try again later.")
      }

      setInfo(null)
      onFilesProcessed(processedFiles)

      // Save token to localStorage for future use
      if (token) {
        localStorage.setItem("github_token", token)
      }
    } catch (error) {
      console.error("GitHub import error:", error)
      const errorMessage = error instanceof Error ? error.message : "Failed to import from GitHub"
      setError(errorMessage)
      onFilesProcessed([])
    }
  }

  // Load token from localStorage on mount
  useState(() => {
    const savedToken = localStorage.getItem("github_token")
    if (savedToken) {
      setToken(savedToken)
    }
  })

  return (
    <div className="space-y-4 mt-8">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {info && (
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>{info}</AlertDescription>
        </Alert>
      )}

      <Card className="border-2 border-border">
        <div className="p-8 md:p-10 space-y-6">
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="p-4 rounded-full bg-primary/10">
              <Github className="w-8 h-8 text-primary" />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-semibold">Import from GitHub</h2>
              <p className="text-sm text-muted-foreground max-w-md text-pretty">
                Fetch repository files directly from GitHub without downloading
              </p>
            </div>
          </div>

          <div className="space-y-4 max-w-md mx-auto">
            <div className="space-y-2">
              <Label htmlFor="repo-url">Repository URL</Label>
              <Input
                id="repo-url"
                type="text"
                placeholder="owner/repo or https://github.com/owner/repo"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                disabled={isProcessing}
                onKeyDown={(e) => e.key === "Enter" && !isProcessing && handleImport()}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="github-token">
                GitHub Token <span className="text-muted-foreground text-xs">(optional, for private repos)</span>
              </Label>
              <Input
                id="github-token"
                type="password"
                placeholder="ghp_..."
                value={token}
                onChange={(e) => setToken(e.target.value)}
                disabled={isProcessing}
              />
              <p className="text-xs text-muted-foreground text-balance">
                Tokens are stored locally and increase rate limits. Create one at{" "}
                <a
                  href="https://github.com/settings/tokens"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  github.com/settings/tokens
                </a>
              </p>
            </div>

            <Button onClick={handleImport} disabled={isProcessing || !repoUrl.trim()} className="w-full" size="lg">
              {isProcessing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Importing...
                </>
              ) : (
                <>
                  <Github className="mr-2 h-4 w-4" />
                  Import Repository
                </>
              )}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
