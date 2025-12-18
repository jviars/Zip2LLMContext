"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FileText, HardDrive, DollarSign, Hash } from "lucide-react"
import type { ProcessedFile, OutputFormat } from "@/app/page"
import type { AIModel } from "./model-selector"

type StatsPanelProps = {
  files: ProcessedFile[]
  format: OutputFormat
  onFormatChange: (format: OutputFormat) => void
  selectedModel: AIModel | null
}

export function StatsPanel({ files, format, onFormatChange, selectedModel }: StatsPanelProps) {
  const totalSize = files.reduce((acc, file) => acc + file.size, 0)
  const tokens = Math.round(totalSize / 4)

  const cost = selectedModel ? (tokens / 1000000) * selectedModel.pricing.prompt : 0

  let costColor = "text-green-500"
  if (cost > 0.5) costColor = "text-red-500"
  else if (cost > 0.1) costColor = "text-yellow-500"

  const getTokenBudgetInfo = () => {
    const contextLimit = selectedModel?.context_length || 128000 // Default to 128K if no model selected

    const percentage = Math.min((tokens / contextLimit) * 100, 100)

    let status = "Safe"
    let statusColor = "text-green-500"
    let bgColor = "bg-green-500"

    if (percentage >= 100) {
      status = "Exceeds Limit"
      statusColor = "text-red-500"
      bgColor = "bg-red-500"
    } else if (percentage >= 90) {
      status = "Critical"
      statusColor = "text-orange-500"
      bgColor = "bg-orange-500"
    } else if (percentage >= 75) {
      status = "High Usage"
      statusColor = "text-yellow-500"
      bgColor = "bg-yellow-500"
    } else if (percentage >= 50) {
      status = "Moderate"
      statusColor = "text-blue-500"
      bgColor = "bg-blue-500"
    }

    return { contextLimit, percentage, status, statusColor, bgColor }
  }

  const budgetInfo = getTokenBudgetInfo()

  return (
    <div className="space-y-2">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">Output Format</CardTitle>
        </CardHeader>
        <CardContent className="pt-3">
          <div className="space-y-1.5">
            <Label htmlFor="format-select" className="text-xs text-muted-foreground">
              Choose format for AI model
            </Label>
            <Select value={format} onValueChange={(v) => onFormatChange(v as OutputFormat)}>
              <SelectTrigger id="format-select" className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="markdown">Markdown (GPT, DeepSeek)</SelectItem>
                <SelectItem value="xml">XML Tags (Claude)</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              {format === "xml" ? "Best for Claude 3.5 Sonnet" : "Universal format for most models"}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">Context Budget</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 pt-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Status</span>
              <span className={`font-semibold ${budgetInfo.statusColor}`}>{budgetInfo.status}</span>
            </div>

            <div className="relative h-2.5 bg-muted rounded-full overflow-hidden">
              <div
                className={`absolute h-full ${budgetInfo.bgColor} transition-all duration-500 rounded-full`}
                style={{ width: `${budgetInfo.percentage}%` }}
              />
            </div>

            <div className="space-y-0.5 pt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">
                  {selectedModel ? selectedModel.name : "No model selected"}
                </span>
                <span className={`font-mono ${budgetInfo.statusColor}`}>
                  {tokens.toLocaleString()} / {budgetInfo.contextLimit.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Context Usage</span>
                <span className="font-mono">{budgetInfo.percentage.toFixed(1)}%</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">Context Statistics</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 pt-3">
          <div className="flex items-center justify-between py-1.5 border-b">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <FileText className="w-4 h-4" />
              Selected Files
            </div>
            <span className="font-mono font-medium">{files.length}</span>
          </div>

          <div className="flex items-center justify-between py-1.5 border-b">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <HardDrive className="w-4 h-4" />
              Total Size
            </div>
            <span className="font-mono font-medium">{(totalSize / 1024).toFixed(1)} KB</span>
          </div>

          <div className="flex items-center justify-between py-1.5 border-b">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Hash className="w-4 h-4" />
              Est. Tokens
            </div>
            <span className="font-mono font-medium">{tokens.toLocaleString()}</span>
          </div>

          <div className="flex items-center justify-between py-1.5">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <DollarSign className="w-4 h-4" />
              Est. Cost ({selectedModel?.name || "No model"})
            </div>
            <span className={`font-mono font-bold ${costColor}`}>{selectedModel ? `$${cost.toFixed(4)}` : "—"}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
