"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Upload,
  PencilLine,
  Sparkles,
  Loader2,
  Check,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  FileText,
} from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useStore } from "@/lib/data/store";
import { useI18n } from "@/lib/i18n/context";
import { DisclaimerBanner } from "@/components/common/disclaimer";
import { CategoryIconBubble } from "@/components/common/category-badge";
import { StatusPill } from "@/components/common/status-pill";
import { mockExtractor, SAMPLE_DOCUMENTS } from "@/lib/extraction/mock-extractor";
import { JURISDICTIONS } from "@/lib/rules/uae-compliance-rules";
import { computeCompany } from "@/lib/rules/engine";
import { today } from "@/lib/date";
import { formatAED } from "@/lib/format";
import type {
  Company,
  EntityType,
  ExtractedFields,
  Jurisdiction,
  SampleDocument,
  VatStagger,
} from "@/lib/data/types";

interface FormState {
  legalName: string;
  entityType: EntityType;
  jurisdiction: Jurisdiction;
  tradeLicenceNumber: string;
  licenceIssueDate: string;
  licenceExpiryDate: string;
  incorporationDate: string;
  financialYearEnd: string;
  trn: string;
  vatStagger: VatStagger;
  employeeCount: string;
  annualRevenueAED: string;
}

const EMPTY_FORM: FormState = {
  legalName: "",
  entityType: "LLC",
  jurisdiction: "MAINLAND_DUBAI",
  tradeLicenceNumber: "",
  licenceIssueDate: "",
  licenceExpiryDate: "",
  incorporationDate: "",
  financialYearEnd: "12-31",
  trn: "",
  vatStagger: "QUARTER_MAR_JUN_SEP_DEC",
  employeeCount: "0",
  annualRevenueAED: "0",
};

const ENTITY_TYPES: { value: EntityType; label: string }[] = [
  { value: "LLC", label: "Mainland LLC" },
  { value: "FREEZONE_CO", label: "Free-zone company" },
  { value: "SOLE_ESTABLISHMENT", label: "Sole establishment" },
  { value: "NATURAL_PERSON", label: "Natural person / freelancer" },
  { value: "BRANCH", label: "Branch" },
];

const VAT_OPTIONS: { value: VatStagger; label: string }[] = [
  { value: "NONE", label: "Not VAT-registered" },
  { value: "MONTHLY", label: "Monthly" },
  { value: "QUARTER_MAR_JUN_SEP_DEC", label: "Quarterly — Mar/Jun/Sep/Dec" },
  { value: "QUARTER_JAN_APR_JUL_OCT", label: "Quarterly — Jan/Apr/Jul/Oct" },
  { value: "QUARTER_FEB_MAY_AUG_NOV", label: "Quarterly — Feb/May/Aug/Nov" },
];

const FYE_OPTIONS = ["12-31", "03-31", "06-30", "09-30"];

const STEPS = ["Method", "Details", "Confirm"];

function fieldsToForm(fields: ExtractedFields): Partial<FormState> {
  const out: Partial<FormState> = {};
  if (fields.legalName) out.legalName = fields.legalName.value;
  if (fields.tradeLicenceNumber) out.tradeLicenceNumber = fields.tradeLicenceNumber.value;
  if (fields.licenceIssueDate) {
    out.licenceIssueDate = fields.licenceIssueDate.value;
    out.incorporationDate = fields.licenceIssueDate.value;
  }
  if (fields.licenceExpiryDate) out.licenceExpiryDate = fields.licenceExpiryDate.value;
  if (fields.jurisdiction) out.jurisdiction = fields.jurisdiction.value;
  if (fields.entityType) out.entityType = fields.entityType.value;
  if (fields.trn) out.trn = fields.trn.value;
  if (fields.financialYearEnd) out.financialYearEnd = fields.financialYearEnd.value;
  return out;
}

function formToCompany(form: FormState, accentIndex: number): Company {
  const slug = form.legalName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24);
  return {
    id: `${slug || "company"}-${Math.random().toString(36).slice(2, 6)}`,
    legalName: form.legalName.trim() || "New Company",
    entityType: form.entityType,
    jurisdiction: form.jurisdiction,
    tradeLicenceNumber: form.tradeLicenceNumber.trim() || "—",
    licenceIssueDate: form.licenceIssueDate || form.incorporationDate || "2024-01-01",
    licenceExpiryDate: form.licenceExpiryDate || "2027-01-01",
    incorporationDate: form.incorporationDate || form.licenceIssueDate || "2024-01-01",
    financialYearEnd: form.financialYearEnd,
    trn: form.trn.trim() || undefined,
    vatStagger: form.trn.trim() ? form.vatStagger : "NONE",
    employeeCount: Number(form.employeeCount) || 0,
    annualRevenueAED: Number(form.annualRevenueAED) || 0,
    ctRegistered: form.entityType !== "NATURAL_PERSON",
    smallBusinessReliefEligible: (Number(form.annualRevenueAED) || 0) <= 3_000_000,
    accent: `text-chart-${(accentIndex % 5) + 1}`,
    identityDocs: [],
  };
}

export default function OnboardingPage() {
  const { t } = useI18n();
  const router = useRouter();
  const companies = useStore((s) => s.companies);
  const addCompany = useStore((s) => s.addCompany);
  const setActive = useStore((s) => s.setActiveCompany);

  const [step, setStep] = useState(0);
  const [method, setMethod] = useState<"upload" | "manual" | null>(null);
  const [sample, setSample] = useState<SampleDocument | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [confidences, setConfidences] = useState<Record<string, number>>({});
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  const set = (k: keyof FormState, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const draft = useMemo(() => formToCompany(form, companies.length), [form, companies.length]);
  const preview = useMemo(() => computeCompany(draft, today()), [draft]);

  const runExtraction = async () => {
    if (!sample) return;
    setExtracting(true);
    try {
      const fields = await mockExtractor.extract({
        fileName: sample.fileName,
        kind: sample.kind,
        sampleId: sample.id,
      });
      const mapped = fieldsToForm(fields);
      setForm((f) => ({ ...f, ...mapped }));
      const conf: Record<string, number> = {};
      Object.entries(fields).forEach(([k, v]) => {
        if (v) conf[k] = (v as { confidence: number }).confidence;
      });
      setConfidences(conf);
      toast.success("Document analysed", { description: `${Object.keys(mapped).length} fields extracted` });
      setStep(1);
    } finally {
      setExtracting(false);
    }
  };

  const create = () => {
    const company = formToCompany(form, companies.length);
    addCompany(company);
    setActive(company.id);
    toast.success(`${company.legalName} added`, {
      description: `${preview.obligations.length} obligations computed`,
    });
    router.push("/dashboard");
  };

  const canContinueDetails = form.legalName.trim().length > 1;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">{t.common.addCompany}</h1>
        <p className="text-sm text-muted-foreground">
          Upload a document for AI extraction, or enter the facts manually.
        </p>
      </div>

      {/* Stepper */}
      <div className="flex items-center gap-2">
        {STEPS.map((label, i) => (
          <div key={label} className="flex flex-1 items-center gap-2">
            <span
              className={cn(
                "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                i < step ? "bg-primary text-primary-foreground" : i === step ? "bg-primary/15 text-primary ring-2 ring-primary/30" : "bg-muted text-muted-foreground",
              )}
            >
              {i < step ? <Check className="h-4 w-4" /> : i + 1}
            </span>
            <span className={cn("text-sm font-medium", i === step ? "text-foreground" : "text-muted-foreground")}>
              {label}
            </span>
            {i < STEPS.length - 1 && <div className="mx-1 h-px flex-1 bg-border" />}
          </div>
        ))}
      </div>

      {/* Step 0 — method */}
      {step === 0 && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <button
              onClick={() => setMethod("upload")}
              className={cn(
                "flex flex-col items-start gap-2 rounded-xl border p-5 text-left transition-colors",
                method === "upload" ? "border-primary bg-accent" : "hover:bg-accent/40",
              )}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Upload className="h-5 w-5" />
              </span>
              <span className="flex items-center gap-1.5 text-sm font-semibold">
                Upload documents
                <span className="inline-flex items-center gap-1 rounded bg-gold/10 px-1.5 py-0.5 text-[10px] font-medium text-gold">
                  <Sparkles className="h-3 w-3" /> AI
                </span>
              </span>
              <span className="text-xs text-muted-foreground">
                Trade licence, VAT certificate or Emirates ID — we extract the fields for you.
              </span>
            </button>

            <button
              onClick={() => {
                setMethod("manual");
                setForm(EMPTY_FORM);
                setConfidences({});
                setStep(1);
              }}
              className={cn(
                "flex flex-col items-start gap-2 rounded-xl border p-5 text-left transition-colors",
                method === "manual" ? "border-primary bg-accent" : "hover:bg-accent/40",
              )}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-foreground">
                <PencilLine className="h-5 w-5" />
              </span>
              <span className="text-sm font-semibold">Enter manually</span>
              <span className="text-xs text-muted-foreground">
                Type the key facts — licence number, dates, jurisdiction and VAT details.
              </span>
            </button>
          </div>

          {method === "upload" && (
            <Card className="space-y-4 p-5">
              <div className="text-sm font-medium">Choose a sample document to analyse</div>
              <div className="grid gap-3 sm:grid-cols-3">
                {SAMPLE_DOCUMENTS.map((doc) => (
                  <button
                    key={doc.id}
                    onClick={() => setSample(doc)}
                    className={cn(
                      "group overflow-hidden rounded-lg border bg-muted/30 text-left transition-all",
                      sample?.id === doc.id ? "ring-2 ring-primary" : "hover:shadow-card",
                    )}
                  >
                    <div className="relative aspect-[3/4] bg-white">
                      <Image src={doc.previewSrc} alt={doc.label} fill unoptimized className="object-contain p-1" />
                      {sample?.id === doc.id && (
                        <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                          <Check className="h-3 w-3" />
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 px-2 py-1.5 text-[11px] font-medium">
                      <FileText className="h-3 w-3 shrink-0 text-muted-foreground" />
                      <span className="truncate">{doc.label}</span>
                    </div>
                  </button>
                ))}
              </div>
              <Button onClick={runExtraction} disabled={!sample || extracting} className="w-full gap-2 sm:w-auto">
                {extracting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Analyzing document…
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" /> Analyse &amp; extract
                  </>
                )}
              </Button>
            </Card>
          )}
        </div>
      )}

      {/* Step 1 — details */}
      {step === 1 && (
        <Card className="space-y-5 p-5">
          {Object.keys(confidences).length > 0 && (
            <div className="flex items-center gap-2 rounded-lg border border-gold/20 bg-gold/5 px-3 py-2 text-xs text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-gold" />
              Pre-filled from your document. Review and edit anything before continuing.
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Legal name" required confidence={confidences.legalName}>
              <Input value={form.legalName} onChange={(e) => set("legalName", e.target.value)} placeholder="Acme Trading LLC" />
            </Field>
            <Field label="Entity type">
              <Select value={form.entityType} onValueChange={(v) => set("entityType", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {ENTITY_TYPES.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Jurisdiction" confidence={confidences.jurisdiction}>
              <Select value={form.jurisdiction} onValueChange={(v) => set("jurisdiction", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.values(JURISDICTIONS).map((j) => <SelectItem key={j.id} value={j.id}>{j.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Trade licence number" confidence={confidences.tradeLicenceNumber}>
              <Input value={form.tradeLicenceNumber} onChange={(e) => set("tradeLicenceNumber", e.target.value)} placeholder="CN-1234567" />
            </Field>
            <Field label="Licence issue date" confidence={confidences.licenceIssueDate}>
              <Input type="date" value={form.licenceIssueDate} onChange={(e) => set("licenceIssueDate", e.target.value)} />
            </Field>
            <Field label="Licence expiry date" confidence={confidences.licenceExpiryDate}>
              <Input type="date" value={form.licenceExpiryDate} onChange={(e) => set("licenceExpiryDate", e.target.value)} />
            </Field>
            <Field label="Financial year-end">
              <Select value={form.financialYearEnd} onValueChange={(v) => set("financialYearEnd", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {FYE_OPTIONS.map((o) => <SelectItem key={o} value={o}>{o.replace("-", " / ")}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
            <Field label="TRN (VAT)" confidence={confidences.trn}>
              <Input value={form.trn} onChange={(e) => set("trn", e.target.value)} placeholder="100xxxxxxxxxxxx" />
            </Field>
            <Field label="VAT filing">
              <Select value={form.vatStagger} onValueChange={(v) => set("vatStagger", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {VAT_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Employees">
              <Input type="number" min={0} value={form.employeeCount} onChange={(e) => set("employeeCount", e.target.value)} />
            </Field>
            <Field label="Annual revenue (AED)">
              <Input type="number" min={0} step={1000} value={form.annualRevenueAED} onChange={(e) => set("annualRevenueAED", e.target.value)} />
            </Field>
          </div>

          <div className="flex justify-between gap-2 pt-2">
            <Button variant="ghost" onClick={() => setStep(0)} className="gap-1.5">
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
            <Button onClick={() => setStep(2)} disabled={!canContinueDetails} className="gap-1.5">
              Continue <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </Card>
      )}

      {/* Step 2 — confirm */}
      {step === 2 && (
        <Card className="space-y-5 p-5">
          <div className="flex items-center gap-3 rounded-lg bg-primary/5 p-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <div className="text-sm font-semibold">{draft.legalName}</div>
              <div className="text-xs text-muted-foreground">
                We computed <span className="nums font-medium text-foreground">{preview.obligations.length}</span> obligations ·{" "}
                <span className="nums font-medium text-gold">{formatAED(preview.fineExposureAvoided + preview.fineAtRisk)}</span> total exposure tracked
              </div>
            </div>
          </div>

          <div className="space-y-2">
            {preview.obligations.slice(0, 6).map((o) => (
              <div key={o.id} className="flex items-center gap-3 rounded-lg border bg-card px-3 py-2">
                <CategoryIconBubble category={o.category} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{o.title}</div>
                  <div className="nums text-xs text-muted-foreground">{o.dueDate.slice(0, 10)}</div>
                </div>
                <StatusPill status={o.status} />
              </div>
            ))}
            {preview.obligations.length === 0 && (
              <p className="text-sm text-muted-foreground">No obligations computed — check the details entered.</p>
            )}
          </div>

          <div className="flex justify-between gap-2 pt-2">
            <Button variant="ghost" onClick={() => setStep(1)} className="gap-1.5">
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
            <Button onClick={create} className="gap-1.5">
              <Check className="h-4 w-4" /> {t.common.addCompany}
            </Button>
          </div>
        </Card>
      )}

      <DisclaimerBanner />
    </div>
  );
}

function Field({
  label,
  required,
  confidence,
  children,
}: {
  label: string;
  required?: boolean;
  confidence?: number;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="flex items-center gap-1.5">
        {label}
        {required && <span className="text-danger">*</span>}
        {confidence !== undefined && (
          <span className="inline-flex items-center gap-0.5 rounded bg-gold/10 px-1 py-0.5 text-[9px] font-medium text-gold">
            <Sparkles className="h-2.5 w-2.5" /> {Math.round(confidence * 100)}%
          </span>
        )}
      </Label>
      {children}
    </div>
  );
}
