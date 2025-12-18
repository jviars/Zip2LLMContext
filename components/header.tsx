"use client"

import { Button } from "@/components/ui/button"
import Image from "next/image"

export function Header({ showReset = false }: { showReset?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <div className={`space-y-1 ${!showReset ? "mx-auto text-center" : ""}`}>
        <div className={`flex items-center gap-2 ${!showReset ? "justify-center" : ""}`}>
          <div className="relative w-10 h-10 shrink-0">
            <Image src="/logo.png" alt="Zip2LLMContext Logo" width={40} height={40} />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-balance">Zip2LLMContext</h1>
        </div>
        <p className="text-sm text-muted-foreground text-pretty">Transform ZIP files into optimized AI context.</p>
      </div>

      {showReset && (
        <Button variant="outline" size="sm" onClick={() => window.location.reload()} className="hidden sm:flex">
          Start Over
        </Button>
      )}
    </div>
  )
}
