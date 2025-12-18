import type { ProcessedFile, OutputFormat } from "@/app/page"

export function generateOutput(files: ProcessedFile[], format: OutputFormat): string {
  try {
    if (!files || files.length === 0) {
      throw new Error("No files provided for output generation")
    }

    const selectedFiles = files.filter((f) => f.selected)

    if (selectedFiles.length === 0) {
      throw new Error("No files selected for output generation")
    }

    if (format === "markdown") {
      return generateMarkdownOutput(selectedFiles)
    } else {
      return generateXMLOutput(selectedFiles)
    }
  } catch (error) {
    console.error("Output generation error:", error)
    return `Error generating output: ${error instanceof Error ? error.message : "Unknown error"}`
  }
}

function generateMarkdownOutput(files: ProcessedFile[]): string {
  try {
    let output = "# Project Context\n\n"
    output += `Generated: ${new Date().toISOString()}\n\n`
    output += `## Files (${files.length})\n\n`

    for (const file of files) {
      const escapedPath = file.path.replace(/[\\`*_{}[\]()#+\-.!]/g, "\\$&")
      output += `### ${escapedPath}\n\n`
      output += "```\n"
      output += file.content
      output += "\n```\n\n"
    }

    return output
  } catch (error) {
    throw new Error(`Failed to generate Markdown output: ${error instanceof Error ? error.message : "Unknown error"}`)
  }
}

function generateXMLOutput(files: ProcessedFile[]): string {
  try {
    let output = '<?xml version="1.0" encoding="UTF-8"?>\n'
    output += "<project_context>\n"
    output += `  <generated>${new Date().toISOString()}</generated>\n`
    output += `  <file_count>${files.length}</file_count>\n`
    output += "  <files>\n"

    for (const file of files) {
      const escapedPath = escapeXML(file.path)
      const escapedContent = escapeXML(file.content)

      output += `    <file path="${escapedPath}">\n`
      output += `      <![CDATA[${file.content}]]>\n`
      output += "    </file>\n"
    }

    output += "  </files>\n"
    output += "</project_context>\n"

    return output
  } catch (error) {
    throw new Error(`Failed to generate XML output: ${error instanceof Error ? error.message : "Unknown error"}`)
  }
}

function escapeXML(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}
