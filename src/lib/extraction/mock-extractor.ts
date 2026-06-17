/**
 * Mock DocumentExtractor — returns realistic fields from preloaded sample
 * documents after a simulated "analyzing…" delay, so the upload demo works out
 * of the box with no API key. Swap for a Claude vision call later.
 */
import type { SampleDocument, ExtractedFields } from "@/lib/data/types";
import type { DocumentExtractor, ExtractionInput } from "./document-extractor";

export const SAMPLE_DOCUMENTS: SampleDocument[] = [
  {
    id: "sample-trade-licence",
    kind: "TRADE_LICENCE",
    fileName: "trade-licence-CN-1098445.pdf",
    label: "Trade Licence — Dubai DET",
    previewSrc: "/sample-docs/trade-licence.svg",
    fields: {
      legalName: { value: "Cedar & Sage Trading LLC", confidence: 0.98 },
      legalNameAr: { value: "سيدار وساج للتجارة ذ.م.م", confidence: 0.91 },
      tradeLicenceNumber: { value: "CN-1098445", confidence: 0.97 },
      licenceIssueDate: { value: "2022-05-11", confidence: 0.95 },
      licenceExpiryDate: { value: "2026-11-20", confidence: 0.95 },
      jurisdiction: { value: "MAINLAND_DUBAI", confidence: 0.93 },
      entityType: { value: "LLC", confidence: 0.9 },
    },
  },
  {
    id: "sample-vat-cert",
    kind: "VAT_CERTIFICATE",
    fileName: "vat-certificate-TRN-100774553200003.pdf",
    label: "VAT Registration Certificate — FTA",
    previewSrc: "/sample-docs/vat-certificate.svg",
    fields: {
      legalName: { value: "Cedar & Sage Trading LLC", confidence: 0.96 },
      trn: { value: "100774553200003", confidence: 0.99 },
      financialYearEnd: { value: "12-31", confidence: 0.84 },
    },
  },
  {
    id: "sample-eid",
    kind: "EMIRATES_ID",
    fileName: "emirates-id-784-1991.jpg",
    label: "Emirates ID — Federal Authority",
    previewSrc: "/sample-docs/emirates-id.svg",
    fields: {
      legalName: { value: "Mariam Al Suwaidi", confidence: 0.97 },
      licenceExpiryDate: { value: "2027-02-08", confidence: 0.95 },
    },
  },
];

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const mockExtractor: DocumentExtractor = {
  async extract(input: ExtractionInput): Promise<ExtractedFields> {
    await delay(1600); // simulate the "analyzing document…" round-trip
    const doc =
      SAMPLE_DOCUMENTS.find((s) => s.id === input.sampleId) ??
      SAMPLE_DOCUMENTS.find((s) => s.kind === input.kind) ??
      SAMPLE_DOCUMENTS[0];
    return doc.fields;
  },
};
