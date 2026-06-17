/**
 * Document extraction contract.
 * Mock implementation now (mock-extractor.ts); a real Claude vision call drops in
 * later by implementing this same interface — no UI changes required.
 */
import type { DocumentKind, ExtractedFields } from "@/lib/data/types";

export interface ExtractionInput {
  fileName: string;
  kind: DocumentKind;
  /** When replaying a preloaded sample, the sample's id. */
  sampleId?: string;
}

export interface DocumentExtractor {
  extract(input: ExtractionInput): Promise<ExtractedFields>;
}
