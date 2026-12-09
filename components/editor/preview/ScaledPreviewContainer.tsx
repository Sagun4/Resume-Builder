"use client";

import { useEffect, useRef, useState } from "react";
import { PAGE_DIMENSIONS, type TemplateId, type ThemeConfig } from "@/lib/templates/tokens";
import type { ResumeContent, SectionConfigItem } from "@/lib/types/resume";
import { ResumePreviewSheet } from "./ResumePreviewSheet";

interface ScaledPreviewContainerProps {
  templateId: TemplateId;
  themeConfig: ThemeConfig;
  sectionConfig: SectionConfigItem[];
  content: ResumeContent;
  showPageBoundary?: boolean;
  zoomOverride?: number | null;
  maxScale?: number;
  interactiveLinks?: boolean;
  className?: string;
}

export function ScaledPreviewContainer({
  templateId,
  themeConfig,
  sectionConfig,
  content,
  showPageBoundary = false,
  zoomOverride = null,
  maxScale = 1.15,
  interactiveLinks = true,
  className = "",
}: ScaledPreviewContainerProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const sheetWrapRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(320);
  const [sheetHeight, setSheetHeight] = useState(
    PAGE_DIMENSIONS[themeConfig.pageSize].heightPt
  );

  const page = PAGE_DIMENSIONS[themeConfig.pageSize];

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    const initialWidth = el.getBoundingClientRect().width;
    if (initialWidth > 0) {
      setContainerWidth(Math.max(160, initialWidth));
    }

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry && entry.contentRect.width > 0) {
        setContainerWidth(Math.max(160, entry.contentRect.width));
      }
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = sheetWrapRef.current;
    if (!el) return;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry && entry.contentRect.height > 0) {
        setSheetHeight(Math.max(page.heightPt, entry.contentRect.height));
      }
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, [page.heightPt]);

  const fitScale = Math.min(maxScale, containerWidth / page.widthPt);
  const scale = zoomOverride ?? fitScale;
  const scaledWidth = Math.round(page.widthPt * scale);
  const scaledHeight = Math.round(sheetHeight * scale);

  return (
    <div ref={hostRef} className={`w-full ${className}`}>
      <div
        className="mx-auto overflow-hidden border border-[#0E0E0E]/15 bg-white shadow-[0_22px_50px_-24px_rgba(14,14,14,0.32)]"
        style={{
          width: `${scaledWidth}px`,
          maxWidth: zoomOverride === null ? "100%" : undefined,
          height: `${scaledHeight}px`,
        }}
      >
        <div
          ref={sheetWrapRef}
          style={{
            width: `${page.widthPt}px`,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
        >
          <ResumePreviewSheet
            templateId={templateId}
            themeConfig={themeConfig}
            sectionConfig={sectionConfig}
            content={content}
            showPageBoundary={showPageBoundary}
            interactiveLinks={interactiveLinks}
          />
        </div>
      </div>
    </div>
  );
}
