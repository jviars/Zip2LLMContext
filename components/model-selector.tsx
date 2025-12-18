"use client"

import { useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Search, Check, AlertCircle, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export type AIModel = {
  id: string
  name: string
  pricing: {
    prompt: number // cost per million tokens
    completion: number
  }
  context_length: number
}

type ModelSelectorProps = {
  selectedModel: AIModel | null
  onModelSelect: (model: AIModel) => void
}

export function ModelSelector({ selectedModel, onModelSelect }: ModelSelectorProps) {
  const [models, setModels] = useState<AIModel[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [error, setError] = useState<string | null>(null)

  const fetchModels = async () => {
    setLoading(true)
    setError(null)

    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 10000) // 10s timeout

      const response = await fetch("https://openrouter.ai/api/v1/models", {
        signal: controller.signal,
      })
      clearTimeout(timeoutId)

      if (!response.ok) {
        throw new Error(`API returned ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()

      if (!data.data || !Array.isArray(data.data)) {
        throw new Error("Invalid API response format")
      }

      const formattedModels: AIModel[] = data.data
        .filter((model: any) => model.pricing?.prompt && model.pricing?.completion)
        .map((model: any) => ({
          id: model.id,
          name: model.name || model.id,
          pricing: {
            prompt: Number.parseFloat(model.pricing.prompt) * 1000000,
            completion: Number.parseFloat(model.pricing.completion) * 1000000,
          },
          context_length: model.context_length || 0,
        }))
        .sort((a: AIModel, b: AIModel) => a.name.localeCompare(b.name))

      if (formattedModels.length === 0) {
        throw new Error("No models with pricing information available")
      }

      setModels(formattedModels)

      const defaultModel = formattedModels.find((m) => m.id.includes("gpt-4o")) || formattedModels[0]
      if (defaultModel && !selectedModel) {
        onModelSelect(defaultModel)
      }
    } catch (err) {
      console.error("Error fetching models:", err)

      let errorMessage = "Failed to load models. Using fallback model."

      if (err instanceof Error) {
        if (err.name === "AbortError") {
          errorMessage = "Request timed out. Using fallback model."
        } else if (err.message.includes("fetch")) {
          errorMessage = "Network error. Check your connection. Using fallback model."
        } else {
          errorMessage = err.message
        }
      }

      setError(errorMessage)

      // Fallback to default model
      const fallbackModel: AIModel = {
        id: "openai/gpt-4o",
        name: "GPT-4o",
        pricing: { prompt: 5.0, completion: 15.0 },
        context_length: 128000,
      }
      setModels([fallbackModel])
      onModelSelect(fallbackModel)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchModels()
  }, [])

  const filteredModels = useMemo(() => {
    if (!search) return models
    const searchLower = search.toLowerCase()
    return models.filter((m) => m.name.toLowerCase().includes(searchLower) || m.id.toLowerCase().includes(searchLower))
  }, [models, search])

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold">AI Model Selection</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="flex items-center justify-between">
              <span className="text-xs">{error}</span>
              <Button variant="ghost" size="sm" onClick={fetchModels} className="h-6 px-2">
                <RefreshCw className="w-3 h-3 mr-1" />
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="model-search" className="text-xs text-muted-foreground">
            Search for your model
          </Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="model-search"
              placeholder="Search models..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-6 text-sm text-muted-foreground">Loading models...</div>
        ) : error ? (
          <div className="flex items-center justify-center py-6 text-sm text-red-500">{error}</div>
        ) : (
          <ScrollArea className="h-[180px] rounded-md border">
            <div className="p-1.5 space-y-0.5">
              {filteredModels.length === 0 ? (
                <div className="text-center py-6 text-sm text-muted-foreground">No models found</div>
              ) : (
                filteredModels.map((model) => (
                  <button
                    key={model.id}
                    onClick={() => onModelSelect(model)}
                    className={cn(
                      "w-full text-left px-2.5 py-1.5 rounded-md text-sm transition-colors",
                      "hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      selectedModel?.id === model.id && "bg-accent",
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate text-sm">{model.name}</div>
                        <div className="text-xs text-muted-foreground truncate">{model.id}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">
                          ${model.pricing.prompt.toFixed(2)}/M tokens
                        </div>
                      </div>
                      {selectedModel?.id === model.id && <Check className="w-4 h-4 text-primary mt-0.5 shrink-0" />}
                    </div>
                  </button>
                ))
              )}
            </div>
          </ScrollArea>
        )}

        {selectedModel && (
          <div className="pt-2 border-t text-xs text-muted-foreground space-y-0.5">
            <div className="flex justify-between">
              <span>Input:</span>
              <span className="font-mono">${selectedModel.pricing.prompt.toFixed(2)}/M</span>
            </div>
            <div className="flex justify-between">
              <span>Output:</span>
              <span className="font-mono">${selectedModel.pricing.completion.toFixed(2)}/M</span>
            </div>
            {selectedModel.context_length > 0 && (
              <div className="flex justify-between">
                <span>Context:</span>
                <span className="font-mono">{selectedModel.context_length.toLocaleString()} tokens</span>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
