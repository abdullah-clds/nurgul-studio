import React from 'react';
import { ToolDefinition } from '../types/tools';
import { ToolLayout } from './common/ToolLayout';

// PDF Edit
import { PdfMergeTool } from './tools/pdf/PdfMergeTool';
import { PdfSplitTool } from './tools/pdf/PdfSplitTool';
import { PdfOrganizeTool } from './tools/pdf/PdfOrganizeTool';
import { PdfCompressTool } from './tools/pdf/PdfCompressTool';
import { PdfNupTool } from './tools/pdf/PdfNupTool';

// Security & Sign
import { PdfSignTool } from './tools/security/PdfSignTool';
import { PdfWatermarkTool } from './tools/security/PdfWatermarkTool';
import { PdfPageNumbersTool } from './tools/security/PdfPageNumbersTool';
import { PdfRedactTool } from './tools/security/PdfRedactTool';
import { PdfProtectTool } from './tools/security/PdfProtectTool';
import { PdfUnlockTool } from './tools/security/PdfUnlockTool';
import { PdfMetadataTool } from './tools/security/PdfMetadataTool';
import { PdfCompareTool } from './tools/security/PdfCompareTool';

// PDF Convert
import { PdfToImagesTool } from './tools/convert/PdfToImagesTool';
import { ImagesToPdfTool } from './tools/convert/ImagesToPdfTool';
import { PdfToWordTool } from './tools/convert/PdfToWordTool';
import { PdfToPptxTool } from './tools/convert/PdfToPptxTool';

// Office
import { WordToPdfTool } from './tools/office/WordToPdfTool';
import { ExcelConverterTool } from './tools/office/ExcelConverterTool';
import { MarkdownPdfTool } from './tools/office/MarkdownPdfTool';

// Image
import { ImageConverterTool } from './tools/image/ImageConverterTool';
import { ImageEditorTool } from './tools/image/ImageEditorTool';
import { ImageTargetCompressTool } from './tools/image/ImageTargetCompressTool';
import { ImageResizeTool } from './tools/image/ImageResizeTool';
import { ImageBgRemoveTool } from './tools/image/ImageBgRemoveTool';
import { ImageMergeTool } from './tools/image/ImageMergeTool';

// Utilities
import { OcrTool } from './tools/utilities/OcrTool';
import { QrGeneratorTool } from './tools/utilities/QrGeneratorTool';
import { ZipTool } from './tools/utilities/ZipTool';
import { TextTools } from './tools/utilities/TextTools';

const TOOL_COMPONENTS: Record<string, React.ComponentType> = {
  'pdf-merge': PdfMergeTool,
  'pdf-split': PdfSplitTool,
  'pdf-organize': PdfOrganizeTool,
  'pdf-compress': PdfCompressTool,
  'pdf-nup': PdfNupTool,
  'pdf-sign': PdfSignTool,
  'pdf-watermark': PdfWatermarkTool,
  'pdf-page-numbers': PdfPageNumbersTool,
  'pdf-redact': PdfRedactTool,
  'pdf-protect': PdfProtectTool,
  'pdf-unlock': PdfUnlockTool,
  'pdf-metadata': PdfMetadataTool,
  'pdf-compare': PdfCompareTool,
  'pdf-to-images': PdfToImagesTool,
  'images-to-pdf': ImagesToPdfTool,
  'pdf-to-word': PdfToWordTool,
  'pdf-to-pptx': PdfToPptxTool,
  'word-to-pdf': WordToPdfTool,
  'excel-converter': ExcelConverterTool,
  'markdown-pdf': MarkdownPdfTool,
  'image-converter': ImageConverterTool,
  'image-target-compress': ImageTargetCompressTool,
  'image-resize': ImageResizeTool,
  'image-bg-remove': ImageBgRemoveTool,
  'image-merge': ImageMergeTool,
  'image-editor': ImageEditorTool,
  'ocr-tool': OcrTool,
  'qr-generator': QrGeneratorTool,
  'zip-tool': ZipTool,
  'text-tools': TextTools,
};

export const ToolRouter: React.FC<{ tool: ToolDefinition; onBack: () => void }> = ({
  tool,
  onBack,
}) => {
  const Component = TOOL_COMPONENTS[tool.id];
  if (!Component) return null;

  return (
    <ToolLayout tool={tool} onBack={onBack}>
      <Component />
    </ToolLayout>
  );
};
