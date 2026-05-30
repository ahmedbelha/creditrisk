import React, { useMemo, useState } from "react";
import { FileText, Upload, CheckCircle, AlertCircle, Download, Trash2, Eye } from "lucide-react";
import { useToast } from "../components/Toast";

type DocType = "ID_CIN" | "SALARY_PROOF" | "CONTRACT" | "BANK_STATEMENT";
type DocStatus = "VERIFIED" | "PENDING" | "REJECTED";

interface ManagedDocument {
  id: string;
  name: string;
  type: DocType;
  status: DocStatus;
  uploadDate: string;
  sizeBytes: number;
  mimeType: string;
  objectUrl: string;
}

const DOC_TYPE_LABEL: Record<DocType, string> = {
  ID_CIN: "ID / CIN",
  SALARY_PROOF: "Salary Proof",
  CONTRACT: "Contract",
  BANK_STATEMENT: "Bank Statement"
};

const ACCEPTED = ["application/pdf", "image/png", "image/jpeg"];
const MAX_SIZE = 10 * 1024 * 1024;

const seedDocs: ManagedDocument[] = [
  {
    id: "seed-1",
    name: "Income_Verification_2026.pdf",
    type: "SALARY_PROOF",
    status: "VERIFIED",
    uploadDate: "2026-04-15",
    sizeBytes: 2.4 * 1024 * 1024,
    mimeType: "application/pdf",
    objectUrl: ""
  },
  {
    id: "seed-2",
    name: "Bank_Statement_May_2026.pdf",
    type: "BANK_STATEMENT",
    status: "VERIFIED",
    uploadDate: "2026-05-01",
    sizeBytes: 1.8 * 1024 * 1024,
    mimeType: "application/pdf",
    objectUrl: ""
  }
];

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function DocumentsPage() {
  const { addToast } = useToast();
  const [documents, setDocuments] = useState<ManagedDocument[]>(seedDocs);
  const [uploading, setUploading] = useState(false);
  const [selectedType, setSelectedType] = useState<DocType>("ID_CIN");

  const coverage = useMemo(() => {
    const required = Object.keys(DOC_TYPE_LABEL) as DocType[];
    const done = required.filter((type) => documents.some((d) => d.type === type));
    return { done: done.length, total: required.length };
  }, [documents]);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];

    if (!ACCEPTED.includes(file.type)) {
      addToast("Only PDF, JPG, and PNG are supported.", "error");
      return;
    }
    if (file.size > MAX_SIZE) {
      addToast("File too large (max 10MB).", "error");
      return;
    }

    setUploading(true);
    const url = URL.createObjectURL(file);
    const next: ManagedDocument = {
      id: `${selectedType}-${Date.now()}`,
      name: file.name,
      type: selectedType,
      status: "PENDING",
      uploadDate: new Date().toISOString().split("T")[0],
      sizeBytes: file.size,
      mimeType: file.type,
      objectUrl: url
    };

    setDocuments((prev) => [...prev.filter((d) => d.type !== selectedType), next]);
    setUploading(false);
    addToast(`${DOC_TYPE_LABEL[selectedType]} uploaded successfully.`, "success");
    e.target.value = "";
  };

  const handleDelete = (id: string) => {
    const doc = documents.find((d) => d.id === id);
    if (doc?.objectUrl) URL.revokeObjectURL(doc.objectUrl);
    setDocuments((prev) => prev.filter((d) => d.id !== id));
    addToast("Document deleted", "info");
  };

  const handlePreview = (doc: ManagedDocument) => {
    if (doc.objectUrl) {
      window.open(doc.objectUrl, "_blank", "noopener,noreferrer");
      return;
    }
    addToast("Preview unavailable for seeded demo file.", "warning");
  };

  const handleDownload = (doc: ManagedDocument) => {
    if (!doc.objectUrl) {
      addToast("Download unavailable for seeded demo file.", "warning");
      return;
    }
    const a = document.createElement("a");
    a.href = doc.objectUrl;
    a.download = doc.name;
    a.click();
    addToast("Download started", "success");
  };

  const getStatusIcon = (status: DocStatus) => {
    if (status === "VERIFIED") return <CheckCircle className="w-5 h-5 text-emerald-500" />;
    if (status === "PENDING") return <AlertCircle className="w-5 h-5 text-amber-500" />;
    return <AlertCircle className="w-5 h-5 text-rose-500" />;
  };

  const getStatusColor = (status: DocStatus) => {
    if (status === "VERIFIED") return "bg-emerald-50 text-emerald-700 border-emerald-200";
    if (status === "PENDING") return "bg-amber-50 text-amber-700 border-amber-200";
    return "bg-rose-50 text-rose-700 border-rose-200";
  };

  return (
    <main className="page-shell">
      <div className="relative z-10 w-full px-2 sm:px-3 lg:px-4 py-8">
        <h1 className="text-4xl font-bold text-slate-900 mb-2">Documents</h1>
        <p className="text-slate-600 mb-8">Upload, preview, download, and manage your verification documents.</p>

        <div className="mb-8 p-6 rounded-2xl bg-white border border-blue-100 shadow-sm">
          <div className="mb-4 flex flex-wrap gap-2">
            {(Object.keys(DOC_TYPE_LABEL) as DocType[]).map((type) => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={`px-3 py-2 rounded-lg border text-sm ${selectedType === type ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-700 border-blue-200"}`}
              >
                {DOC_TYPE_LABEL[type]}
              </button>
            ))}
          </div>

          <label className="flex items-center justify-center gap-4 cursor-pointer p-8 rounded-xl border-2 border-dashed border-blue-200 bg-blue-50/60">
            <div className="flex flex-col items-center">
              <Upload className="w-8 h-8 text-blue-600 mb-2" />
              <span className="text-slate-900 font-medium">Upload {DOC_TYPE_LABEL[selectedType]}</span>
              <span className="text-slate-500 text-sm">PDF, JPG, PNG up to 10MB</span>
            </div>
            <input type="file" onChange={handleUpload} disabled={uploading} className="hidden" accept=".pdf,.jpg,.jpeg,.png" />
          </label>

          <p className="mt-4 text-sm text-slate-600">
            Required coverage: <strong>{coverage.done}/{coverage.total}</strong>
          </p>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Your Documents</h2>
          {documents.length === 0 ? (
            <div className="text-center py-12 text-slate-500 bg-white rounded-2xl border border-blue-100">
              <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg">No documents uploaded yet</p>
            </div>
          ) : (
            documents.map((doc) => (
              <div key={doc.id} className="p-6 rounded-2xl bg-white border border-blue-100 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-start gap-4">
                  <FileText className="w-8 h-8 text-blue-600 flex-shrink-0 mt-1" />
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-medium text-slate-900">{doc.name}</h3>
                      {getStatusIcon(doc.status)}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-500 mb-3">
                      <span>{DOC_TYPE_LABEL[doc.type]}</span>
                      <span>•</span>
                      <span>{formatBytes(doc.sizeBytes)}</span>
                      <span>•</span>
                      <span>{new Date(doc.uploadDate).toLocaleDateString()}</span>
                    </div>
                    <span className={`inline-block px-3 py-1 rounded text-xs font-medium border ${getStatusColor(doc.status)}`}>{doc.status}</span>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handlePreview(doc)} className="p-2 hover:bg-blue-50 rounded transition-colors"><Eye className="w-5 h-5 text-slate-500 hover:text-blue-700" /></button>
                    <button onClick={() => handleDownload(doc)} className="p-2 hover:bg-blue-50 rounded transition-colors"><Download className="w-5 h-5 text-slate-500 hover:text-blue-700" /></button>
                    <button onClick={() => handleDelete(doc.id)} className="p-2 hover:bg-rose-50 rounded transition-colors"><Trash2 className="w-5 h-5 text-slate-500 hover:text-rose-600" /></button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </main>
  );
}
