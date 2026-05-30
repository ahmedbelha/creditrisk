import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { leasingService, dashboardService } from "../services/apiService";
import authService from "../services/authService";
import { useToast } from "../components/Toast";
import VehicleCardImage from "../components/VehicleCardImage";
import { CheckCircle2, Calculator, Activity, MessageCircle, Send, X, Paperclip, Eye, Download, Trash2 } from "lucide-react";

type AdvisorRole = "advisor" | "user";

interface ChatMessage {
  id: string;
  role: AdvisorRole;
  text: string;
  ts: number;
}

interface LeaseDocument {
  id: string;
  type: "ID_CIN" | "SALARY_PROOF" | "CONTRACT" | "BANK_STATEMENT";
  name: string;
  sizeBytes: number;
  objectUrl: string;
  file: File;
}

const DOC_LABELS: Record<LeaseDocument["type"], string> = {
  ID_CIN: "ID / CIN",
  SALARY_PROOF: "Salary Proof",
  CONTRACT: "Contract",
  BANK_STATEMENT: "Bank Statement"
};

const ACCEPTED_TYPES = ["application/pdf", "image/png", "image/jpeg"];
const MAX_DOC_SIZE = 10 * 1024 * 1024;

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
});

const preciseCurrencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2
});

function formatCurrency(value: number | string) {
  return currencyFormatter.format(Number(value || 0));
}

function formatPreciseCurrency(value: number | string) {
  return preciseCurrencyFormatter.format(Number(value || 0));
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const vehicleCatalog = {
  "Mercedes-Benz": {
    models: {
      "A-Class": [
        { trim: "A180 Progressive", price: 39500, downPayment: 5900 },
        { trim: "A200 AMG Line", price: 44200, downPayment: 6600 }
      ],
      "C-Class": [
        { trim: "C180 Avantgarde", price: 52000, downPayment: 7800 },
        { trim: "C200 AMG", price: 58500, downPayment: 8800 },
        { trim: "C300", price: 66500, downPayment: 9950 }
      ],
      "E-Class": [
        { trim: "E200 Avantgarde", price: 68000, downPayment: 10200 },
        { trim: "E300 AMG Line", price: 79500, downPayment: 11900 }
      ],
      "GLC": [
        { trim: "GLC 200 AMG", price: 72000, downPayment: 10800 },
        { trim: "GLC 300 4MATIC", price: 84500, downPayment: 12700 }
      ],
      "GLE": [
        { trim: "GLE 350 AMG", price: 98000, downPayment: 14700 },
        { trim: "GLE 450 4MATIC", price: 112000, downPayment: 16800 }
      ]
    }
  },
  BMW: {
    models: {
      "118i": [
        { trim: "Advantage", price: 36500, downPayment: 5500 },
        { trim: "M Sport", price: 41800, downPayment: 6300 }
      ],
      "320i": [
        { trim: "Sport Line", price: 49500, downPayment: 7400 },
        { trim: "M Sport", price: 56200, downPayment: 8450 }
      ],
      "520i": [
        { trim: "Luxury Line", price: 64000, downPayment: 9600 },
        { trim: "M Sport", price: 72500, downPayment: 10900 }
      ],
      "X1": [
        { trim: "sDrive18i", price: 45200, downPayment: 6800 },
        { trim: "xDrive20i", price: 54800, downPayment: 8200 }
      ],
      "X3": [
        { trim: "xDrive20i", price: 62000, downPayment: 9300 },
        { trim: "M40i", price: 78500, downPayment: 11800 }
      ],
      "X5": [
        { trim: "xDrive40i", price: 82500, downPayment: 12400 },
        { trim: "M Sport Pro", price: 94500, downPayment: 14200 }
      ],
      "M3": [
        { trim: "Competition", price: 108000, downPayment: 16200 },
        { trim: "CS", price: 128000, downPayment: 19200 }
      ]
    }
  },
  Audi: {
    models: {
      "A3": [
        { trim: "Sportback", price: 38200, downPayment: 5700 },
        { trim: "S Line", price: 43600, downPayment: 6550 }
      ],
      "A4": [
        { trim: "Advanced", price: 47200, downPayment: 7100 },
        { trim: "S Line", price: 53900, downPayment: 8100 }
      ],
      "A6": [
        { trim: "Sport", price: 62000, downPayment: 9300 },
        { trim: "S Line", price: 71500, downPayment: 10700 }
      ],
      "Q3": [
        { trim: "Advanced", price: 44500, downPayment: 6700 },
        { trim: "S Line", price: 51200, downPayment: 7700 }
      ],
      "Q5": [
        { trim: "Advanced", price: 58000, downPayment: 8700 },
        { trim: "S Line", price: 66500, downPayment: 9980 }
      ],
      "Q7": [
        { trim: "Advanced", price: 82000, downPayment: 12300 },
        { trim: "S Line", price: 94000, downPayment: 14100 }
      ],
      "e-tron": [
        { trim: "50 quattro", price: 78000, downPayment: 11700 },
        { trim: "55 quattro", price: 92000, downPayment: 13800 }
      ]
    }
  },
  Toyota: {
    models: {
      "Yaris": [
        { trim: "Hybrid Dynamic", price: 24500, downPayment: 3700 },
        { trim: "Hybrid Premiere", price: 27800, downPayment: 4200 }
      ],
      "Corolla": [
        { trim: "Comfort", price: 28500, downPayment: 4300 },
        { trim: "GR Sport", price: 34200, downPayment: 5100 }
      ],
      "Camry": [
        { trim: "Hybrid Business", price: 38000, downPayment: 5700 },
        { trim: "Hybrid Lounge", price: 43500, downPayment: 6500 }
      ],
      "RAV4": [
        { trim: "Hybrid Active", price: 42000, downPayment: 6300 },
        { trim: "Hybrid Style", price: 48500, downPayment: 7300 }
      ],
      "Land Cruiser": [
        { trim: "GX", price: 72000, downPayment: 10800 },
        { trim: "VX", price: 88000, downPayment: 13200 }
      ]
    }
  },
  Volkswagen: {
    models: {
      "Golf": [
        { trim: "Life 1.5 TSI", price: 31500, downPayment: 4700 },
        { trim: "R-Line", price: 37800, downPayment: 5700 }
      ],
      "Polo": [
        { trim: "Life 1.0 TSI", price: 24500, downPayment: 3700 },
        { trim: "R-Line", price: 29200, downPayment: 4400 }
      ],
      "Tiguan": [
        { trim: "Life 1.5 TSI", price: 42000, downPayment: 6300 },
        { trim: "R-Line 4Motion", price: 52500, downPayment: 7900 }
      ],
      "Passat": [
        { trim: "Business 2.0 TDI", price: 44000, downPayment: 6600 },
        { trim: "Elegance", price: 51000, downPayment: 7650 }
      ],
      "ID.4": [
        { trim: "Pro Performance", price: 52000, downPayment: 7800 },
        { trim: "GTX 4Motion", price: 62000, downPayment: 9300 }
      ]
    }
  },
  Porsche: {
    models: {
      "Cayenne": [
        { trim: "Base", price: 92000, downPayment: 13800 },
        { trim: "S", price: 112000, downPayment: 16800 }
      ],
      "Macan": [
        { trim: "Base", price: 68000, downPayment: 10200 },
        { trim: "S", price: 82000, downPayment: 12300 }
      ],
      "Panamera": [
        { trim: "4S", price: 118000, downPayment: 17700 },
        { trim: "Turbo", price: 158000, downPayment: 23700 }
      ],
      "911": [
        { trim: "Carrera", price: 138000, downPayment: 20700 },
        { trim: "Carrera S", price: 162000, downPayment: 24300 }
      ],
      "Taycan": [
        { trim: "4S", price: 128000, downPayment: 19200 },
        { trim: "Turbo", price: 168000, downPayment: 25200 }
      ]
    }
  },
  Tesla: {
    models: {
      "Model 3": [
        { trim: "Standard Range", price: 48000, downPayment: 7200 },
        { trim: "Long Range AWD", price: 58000, downPayment: 8700 },
        { trim: "Performance", price: 68000, downPayment: 10200 }
      ],
      "Model Y": [
        { trim: "Long Range AWD", price: 62000, downPayment: 9300 },
        { trim: "Performance", price: 72000, downPayment: 10800 }
      ],
      "Model S": [
        { trim: "Long Range", price: 98000, downPayment: 14700 },
        { trim: "Plaid", price: 128000, downPayment: 19200 }
      ],
      "Model X": [
        { trim: "Long Range", price: 112000, downPayment: 16800 },
        { trim: "Plaid", price: 138000, downPayment: 20700 }
      ]
    }
  },
  Kia: {
    models: {
      "Sportage": [
        { trim: "Concept 1.6 T-GDI", price: 34500, downPayment: 5200 },
        { trim: "GT-Line 4WD", price: 42000, downPayment: 6300 }
      ],
      "Sorento": [
        { trim: "Concept 2.0 CRDi", price: 42000, downPayment: 6300 },
        { trim: "GT-Line 4WD", price: 52000, downPayment: 7800 }
      ],
      "EV6": [
        { trim: "Standard RWD", price: 48000, downPayment: 7200 },
        { trim: "GT-Line AWD", price: 58000, downPayment: 8700 }
      ],
      "Stinger": [
        { trim: "GT 2.5T", price: 52000, downPayment: 7800 },
        { trim: "GT 3.3T AWD", price: 62000, downPayment: 9300 }
      ]
    }
  },
  "Land Rover": {
    models: {
      "Defender": [
        { trim: "90 S", price: 72000, downPayment: 10800 },
        { trim: "110 HSE", price: 88000, downPayment: 13200 }
      ],
      "Discovery": [
        { trim: "S Td6", price: 68000, downPayment: 10200 },
        { trim: "HSE Td6", price: 82000, downPayment: 12300 }
      ],
      "Range Rover": [
        { trim: "SE D300", price: 118000, downPayment: 17700 },
        { trim: "Autobiography D350", price: 158000, downPayment: 23700 }
      ],
      "Range Rover Sport": [
        { trim: "S D300", price: 88000, downPayment: 13200 },
        { trim: "HSE D350", price: 108000, downPayment: 16200 }
      ]
    }
  },
  Peugeot: {
    models: {
      "208": [
        { trim: "Active 1.2 PureTech", price: 22500, downPayment: 3400 },
        { trim: "GT 1.2 PureTech", price: 28000, downPayment: 4200 }
      ],
      "308": [
        { trim: "Active Pack 1.2", price: 28500, downPayment: 4300 },
        { trim: "GT 1.6 THP", price: 36000, downPayment: 5400 }
      ],
      "3008": [
        { trim: "Active Pack 1.5 BlueHDi", price: 38000, downPayment: 5700 },
        { trim: "GT 1.6 THP", price: 46500, downPayment: 7000 }
      ],
      "e-208": [
        { trim: "Active", price: 36000, downPayment: 5400 },
        { trim: "GT", price: 42000, downPayment: 6300 }
      ]
    }
  },
  Nissan: {
    models: {
      "Qashqai": [
        { trim: "Acenta 1.3 DIG-T", price: 32000, downPayment: 4800 },
        { trim: "Tekna+ e-Power", price: 42000, downPayment: 6300 }
      ],
      "Juke": [
        { trim: "N-Connecta 1.0 DIG-T", price: 26500, downPayment: 4000 },
        { trim: "Tekna 1.6 Hybrid", price: 34000, downPayment: 5100 }
      ],
      "Ariya": [
        { trim: "87kWh FWD", price: 52000, downPayment: 7800 },
        { trim: "87kWh e-4ORCE", price: 62000, downPayment: 9300 }
      ],
      "X-Trail": [
        { trim: "Acenta e-Power", price: 44000, downPayment: 6600 },
        { trim: "Tekna e-4ORCE", price: 54000, downPayment: 8100 }
      ]
    }
  },
  Mazda: {
    models: {
      "Mazda3": [
        { trim: "Skyactiv-G 2.0", price: 28000, downPayment: 4200 },
        { trim: "Skyactiv-X Homura", price: 36000, downPayment: 5400 }
      ],
      "CX-5": [
        { trim: "Skyactiv-G 2.0 AWD", price: 38000, downPayment: 5700 },
        { trim: "Skyactiv-D Homura", price: 46000, downPayment: 6900 }
      ],
      "CX-60": [
        { trim: "e-Skyactiv D AWD", price: 52000, downPayment: 7800 },
        { trim: "Homura Plus", price: 62000, downPayment: 9300 }
      ],
      "MX-5": [
        { trim: "Skyactiv-G 132", price: 32000, downPayment: 4800 },
        { trim: "Skyactiv-G 184 RF", price: 42000, downPayment: 6300 }
      ]
    }
  }
};

export default function LeasingPage() {
  const user = authService.getUser();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const brands = Object.keys(vehicleCatalog);
  const [selectedBrand, setSelectedBrand] = useState("BMW");
  const brandData = (vehicleCatalog as any)[selectedBrand] || (vehicleCatalog as any)["BMW"];
  const models = Object.keys(brandData.models);
  const [selectedModel, setSelectedModel] = useState("118i");
  const trims = brandData.models[selectedModel] || brandData.models[models[0]];
  const [selectedTrim, setSelectedTrim] = useState(trims[0].trim);
  const trim = trims.find((item: any) => item.trim === selectedTrim) || trims[0];

  const [term, setTerm] = useState(36);
  const [customDownPayment, setCustomDownPayment] = useState(trim.downPayment);

  const [apiVehicles, setApiVehicles] = useState<any[]>([]);
  const [leaseMessage, setLeaseMessage] = useState("");
  const [leaseSubmitting, setLeaseSubmitting] = useState(false);
  const [showCompareModal, setShowCompareModal] = useState(false);

  const [profile, setProfile] = useState({
    salary: 5000,
    activeDebt: 0,
    stabilityScore: 50
  });

  const [advisorOpen, setAdvisorOpen] = useState(false);
  const [advisorTyping, setAdvisorTyping] = useState(false);
  const [advisorInput, setAdvisorInput] = useState("");
  const [chat, setChat] = useState<ChatMessage[]>([]);

  const [leaseDocs, setLeaseDocs] = useState<LeaseDocument[]>([]);
  const [selectedDocType, setSelectedDocType] = useState<LeaseDocument["type"]>("ID_CIN");

  useEffect(() => {
    if (user) {
      dashboardService
        .getClientDashboard()
        .then((data: any) => {
          const salary = data.monthlySpending > 0 ? data.monthlySpending * 1.5 : 8500;
          setProfile({
            salary,
            stabilityScore: data.stabilityScore,
            activeDebt: data.debtToIncomeRatio * salary
          });
        })
        .catch(() => undefined);
    }
  }, [user]);

  useEffect(() => {
    setCustomDownPayment(trim.downPayment);
  }, [trim]);

  useEffect(() => {
    let active = true;
    leasingService
      .getAvailableVehicles(0, 100)
      .then((vehicles: any) => {
        if (!active) return;
        if (Array.isArray(vehicles)) setApiVehicles(vehicles);
        else if (vehicles?.content && Array.isArray(vehicles.content)) setApiVehicles(vehicles.content);
      })
      .catch(() => {
        if (active) setApiVehicles([]);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      leaseDocs.forEach((doc) => URL.revokeObjectURL(doc.objectUrl));
    };
  }, [leaseDocs]);

  const backendVehicle =
    apiVehicles.find((vehicle: any) =>
      vehicle.brand.toLowerCase() === selectedBrand.toLowerCase() &&
      vehicle.model.toLowerCase() === selectedModel.toLowerCase() &&
      (!vehicle.trimName || vehicle.trimName.toLowerCase() === selectedTrim.toLowerCase())
    ) ||
    apiVehicles.find(
      (vehicle: any) =>
        vehicle.brand.toLowerCase() === selectedBrand.toLowerCase() &&
        vehicle.model.toLowerCase() === selectedModel.toLowerCase()
    );

  const calc = useMemo(() => {
    const vehiclePrice = trim.price;
    const downPayment = Math.min(Math.max(customDownPayment, vehiclePrice * 0.1), vehiclePrice * 0.6);
    const residualRate = term <= 24 ? 0.56 : term <= 36 ? 0.47 : term <= 48 ? 0.39 : 0.31;
    const residualValue = vehiclePrice * residualRate;

    const rate = profile.stabilityScore >= 80 ? 0.039 : profile.stabilityScore >= 65 ? 0.052 : 0.069;
    
    const pv = Math.max(vehiclePrice - downPayment, 0);
    const fv = residualValue;
    const r = rate / 12;
    const n = term;
    
    let monthlyCore = 0;
    if (r === 0) {
      monthlyCore = (pv - fv) / n;
    } else {
      monthlyCore = (pv - fv / Math.pow(1 + r, n)) * (r / (1 - Math.pow(1 + r, -n)));
    }
    
    const maintenance = vehiclePrice * 0.0028;
    const insurance = vehiclePrice * 0.0012;
    const monthlyPayment = Math.max(0, monthlyCore) + maintenance + insurance;

    const totalLeaseCost = downPayment + monthlyPayment * term;
    const totalInterest = Math.max(monthlyCore * term - pv + fv, 0);

    let score = 100;
    
    if (profile.salary < 3500) score -= 25;
    else if (profile.salary <= 7000) score -= 10;
    
    const totalDebt = profile.activeDebt + monthlyPayment;
    const dtiPercentage = profile.salary <= 0 ? 100 : (totalDebt / profile.salary) * 100;
    
    if (dtiPercentage > 40) score -= 30;
    else if (dtiPercentage >= 30) score -= 15;
    
    const downPaymentRatio = downPayment / Math.max(vehiclePrice, 1);
    if (downPaymentRatio >= 0.20) score += 10;
    
    if (profile.stabilityScore < 40) score -= 15;
    else if (profile.stabilityScore >= 75) score += 10;
    
    if (vehiclePrice >= 50000 && profile.salary < 8000) {
       score -= 15; 
    }
    
    const affordabilityScore = Math.round(Math.max(0, Math.min(100, score)));
    const approvalChance = affordabilityScore;
    const dtiDecimal = profile.salary <= 0 ? 1.0 : totalDebt / profile.salary;

    return {
      vehiclePrice,
      downPayment,
      rate,
      monthlyPayment,
      totalLeaseCost,
      totalInterest,
      affordabilityScore,
      approvalChance,
      projectedDti: dtiDecimal,
      stage: affordabilityScore >= 80 ? "Approved" : affordabilityScore >= 60 ? "Review" : "High Risk"
    };
  }, [trim.price, customDownPayment, term, profile]);

  useEffect(() => {
    if (!advisorOpen || chat.length > 0) return;
    const intro = `Hello ${user?.name || "there"}. Based on ${selectedBrand} ${selectedModel} ${trim.trim}, your estimate is ${formatPreciseCurrency(calc.monthlyPayment)}/month over ${term} months, with ${formatCurrency(calc.downPayment)} down. I can help with affordability, documents, eligibility, and approval odds.`;
    setChat([{ id: "intro", role: "advisor", text: intro, ts: Date.now() }]);
  }, [advisorOpen, chat.length, user?.name, selectedBrand, selectedModel, trim.trim, calc.monthlyPayment, term, calc.downPayment]);

  function selectBrand(brand: string) {
    const brandInfo = (vehicleCatalog as any)[brand];
    const nextModels = Object.keys(brandInfo.models);
    const nextTrims = brandInfo.models[nextModels[0]];
    setSelectedBrand(brand);
    setSelectedModel(nextModels[0]);
    setSelectedTrim(nextTrims[0].trim);
  }

  function selectModel(model: string) {
    const nextTrims = (brandData as any).models[model];
    setSelectedModel(model);
    setSelectedTrim(nextTrims[0].trim);
  }

  function generateAdvisorReply(question: string) {
    const q = question.toLowerCase();
    if (q.includes("afford") || q.includes("eligible") || q.includes("approval")) {
      return `Affordability score is ${calc.affordabilityScore}/100 and projected DTI is ${(calc.projectedDti * 100).toFixed(1)}%. For stronger approval, keep DTI below 40% and maintain at least 20% down payment.`;
    }
    if (q.includes("monthly") || q.includes("payment") || q.includes("term")) {
      return `Current monthly estimate is ${formatPreciseCurrency(calc.monthlyPayment)} at ${(calc.rate * 100).toFixed(2)}% annual rate. Total interest estimate is ${formatCurrency(calc.totalInterest)}.`;
    }
    if (q.includes("down")) {
      return `Down payment is ${formatCurrency(calc.downPayment)} (${((calc.downPayment / calc.vehiclePrice) * 100).toFixed(1)}% of vehicle value). Increasing it improves approval and lowers monthly pressure.`;
    }
    if (q.includes("document") || q.includes("paper")) {
      return "Required documents are ID/CIN, salary proof, contract/employment letter, and recent bank statements. A complete file typically gets faster decisioning.";
    }
    return `Estimated approval chance for this scenario is ${calc.approvalChance}%. I can recommend a term/down-payment mix if you want to target 80%+ approval.`;
  }

  function sendAdvisorMessage(text: string) {
    const clean = text.trim();
    if (!clean) return;
    setChat((prev) => [...prev, { id: `u-${Date.now()}`, role: "user", text: clean, ts: Date.now() }]);
    setAdvisorInput("");
    setAdvisorTyping(true);
    window.setTimeout(() => {
      setChat((prev) => [...prev, { id: `a-${Date.now()}`, role: "advisor", text: generateAdvisorReply(clean), ts: Date.now() }]);
      setAdvisorTyping(false);
    }, 750);
  }

  function handleLeaseDocUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    if (!ACCEPTED_TYPES.includes(file.type)) {
      addToast("Only PDF, PNG or JPG files are allowed.", "error");
      return;
    }
    if (file.size > MAX_DOC_SIZE) {
      addToast("File exceeds 10MB limit.", "error");
      return;
    }
    const existing = leaseDocs.find((d) => d.type === selectedDocType);
    if (existing) URL.revokeObjectURL(existing.objectUrl);
    const next: LeaseDocument = {
      id: `${selectedDocType}-${Date.now()}`,
      type: selectedDocType,
      name: file.name,
      sizeBytes: file.size,
      objectUrl: URL.createObjectURL(file),
      file
    };
    setLeaseDocs((prev) => [...prev.filter((d) => d.type !== selectedDocType), next]);
    addToast(`${DOC_LABELS[selectedDocType]} uploaded successfully.`, "success");
    e.target.value = "";
  }

  function previewDoc(doc: LeaseDocument) {
    window.open(doc.objectUrl, "_blank", "noopener,noreferrer");
  }

  function downloadDoc(doc: LeaseDocument) {
    const a = document.createElement("a");
    a.href = doc.objectUrl;
    a.download = doc.name;
    a.click();
    addToast(`Downloading ${doc.name}`, "info");
  }

  function deleteDoc(doc: LeaseDocument) {
    URL.revokeObjectURL(doc.objectUrl);
    setLeaseDocs((prev) => prev.filter((d) => d.id !== doc.id));
    addToast(`${DOC_LABELS[doc.type]} removed`, "info");
  }

  async function applyForLease() {
    setLeaseMessage("");
    if (!user) {
      addToast("Please sign in to apply", "warning");
      navigate("/login");
      return;
    }
    const missingDocTypes = (Object.keys(DOC_LABELS) as LeaseDocument["type"][]).filter((type) => !leaseDocs.some((doc) => doc.type === type));
    if (missingDocTypes.length > 0) {
      setLeaseMessage(`Missing required documents: ${missingDocTypes.map((t) => DOC_LABELS[t]).join(", ")}.`);
      addToast("Please upload all required documents before applying.", "warning");
      return;
    }

    const submitVehicleId = backendVehicle?.id || 1;
    try {
      setLeaseSubmitting(true);
      await leasingService.applyForLease({
        vehicleId: submitVehicleId,
        downPayment: Math.round(calc.downPayment),
        leaseTerm: term,
        monthlyPayment: Math.round(calc.monthlyPayment),
        insuranceIncluded: true,
        maintenanceIncluded: true,
        startDate: new Date().toISOString().split("T")[0]
      });
      setLeaseMessage(`Request received. Estimated approval chance: ${calc.approvalChance}%. Compass Bank advisors will contact you shortly.`);
      addToast("Lease request submitted", "success");
    } catch (error: any) {
      setLeaseMessage(error.message || "Failed to submit request.");
      addToast("Failed to submit request", "error");
    } finally {
      setLeaseSubmitting(false);
    }
  }

  const ringCircumference = 2 * Math.PI * 40;
  const strokeDashoffset = ringCircumference - (calc.affordabilityScore / 100) * ringCircumference;

  return (
    <main className="page-shell">
      <section className="lease-hero-premium" style={{ backgroundImage: "linear-gradient(to right, rgba(15,23,42,0.58) 0%, rgba(15,23,42,0.32) 100%), url('https://images.unsplash.com/photo-1503376712351-469b61d53347?auto=format&fit=crop&q=80&w=2000')", backgroundSize: "cover", backgroundPosition: "center" }}>
        <div className="lease-hero-overlay">
          <span className="eyebrow">Compass Drive Finance</span>
          <h1>Premium vehicle leasing with intelligent approval simulation.</h1>
          <p>Compare monthly cost, total lease cost, interest, and affordability in real-time before you apply.</p>
          <div className="hero-actions">
            <button className="button-primary" onClick={() => document.getElementById("lease-simulator")?.scrollIntoView({ behavior: "smooth" })}>Start Simulator</button>
            <button className="button-secondary" onClick={() => navigate("/support")}>Talk to Advisor</button>
          </div>
        </div>
      </section>

      <section id="lease-simulator" className="lease-builder premium" style={{ gap: 32 }}>
        <div className="lease-builder-header" style={{ width: "100%", flex: "none" }}>
          <div>
            <span className="eyebrow" style={{ display: "flex", alignItems: "center", gap: 8 }}><Calculator size={16} /> Smart Fleet Selector</span>
            <h2>Configure your lease offer.</h2>
          </div>
          <div className="lease-mini-metrics">
            <span>Decision in 24h</span>
            <span>Terms 24-60m</span>
            <span>Base Rate {(calc.rate * 100).toFixed(2)}%</span>
          </div>
        </div>

        <div className="lease-configurator" style={{ display: "flex", gap: 24, flexWrap: "wrap", width: "100%" }}>
          <div className="selector-panel" style={{ flex: 1.5, minWidth: 400 }}>
            <div className="selector-step">
              <span>Step 1</span>
              <h3>Select Brand</h3>
              <div className="brand-grid">
                {brands.map((brand) => (
                  <button key={brand} className={selectedBrand === brand ? "active" : ""} onClick={() => selectBrand(brand)}>{brand}</button>
                ))}
              </div>
            </div>

            <div className="selector-step">
              <span>Step 2</span>
              <h3>Select Model</h3>
              <div className="option-row">
                {models.map((model) => (
                  <button key={model} className={selectedModel === model ? "active" : ""} onClick={() => selectModel(model)}>{model}</button>
                ))}
              </div>
            </div>

            <div className="selector-step">
              <span>Step 3</span>
              <h3>Select Version / Trim</h3>
              <div className="option-row">
                {trims.map((item: any) => (
                  <button key={item.trim} className={selectedTrim === item.trim ? "active" : ""} onClick={() => setSelectedTrim(item.trim)}>{item.trim}</button>
                ))}
              </div>
            </div>

            <div className="selector-step">
              <span>Step 4</span>
              <h3>Financial Configuration</h3>
              <div style={{ marginBottom: 24 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <label style={{ fontWeight: 500 }}>Down Payment</label>
                  <strong style={{ color: "#1d4ed8" }}>{formatCurrency(customDownPayment)}</strong>
                </div>
                <input type="range" min={trim.downPayment * 0.5} max={trim.price * 0.6} step={500} value={customDownPayment} onChange={(e) => setCustomDownPayment(Number(e.target.value))} style={{ width: "100%", accentColor: "#1d4ed8" }} />
              </div>

              <div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <label style={{ fontWeight: 500 }}>Duration (Months)</label>
                  <strong style={{ color: "#1d4ed8" }}>{term} months</strong>
                </div>
                <input type="range" min={24} max={60} step={12} value={term} onChange={(e) => setTerm(Number(e.target.value))} style={{ width: "100%", accentColor: "#1d4ed8" }} />
              </div>
            </div>

            <div className="selector-step">
              <span>Step 5</span>
              <h3>Required Leasing Documents</h3>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
                {(Object.keys(DOC_LABELS) as LeaseDocument["type"][]).map((type) => (
                  <button key={type} className={selectedDocType === type ? "active" : ""} onClick={() => setSelectedDocType(type)}>{DOC_LABELS[type]}</button>
                ))}
              </div>

              <label className="button-secondary" style={{ display: "inline-flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                <Paperclip size={16} /> Upload {DOC_LABELS[selectedDocType]}
                <input type="file" accept=".pdf,.png,.jpg,.jpeg" className="hidden" onChange={handleLeaseDocUpload} />
              </label>

              <div style={{ marginTop: 14, display: "grid", gap: 10 }}>
                {leaseDocs.length === 0 ? (
                  <p style={{ color: "#64748b", margin: 0 }}>No document uploaded yet.</p>
                ) : (
                  leaseDocs.map((doc) => (
                    <div key={doc.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", border: "1px solid rgba(59,130,246,0.18)", borderRadius: 12, padding: 10, background: "#fff" }}>
                      <div>
                        <strong style={{ display: "block" }}>{DOC_LABELS[doc.type]}</strong>
                        <small style={{ color: "#64748b" }}>{doc.name} · {formatBytes(doc.sizeBytes)}</small>
                      </div>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button className="button-secondary" style={{ padding: "6px 10px" }} onClick={() => previewDoc(doc)}><Eye size={14} /></button>
                        <button className="button-secondary" style={{ padding: "6px 10px" }} onClick={() => downloadDoc(doc)}><Download size={14} /></button>
                        <button className="button-secondary" style={{ padding: "6px 10px" }} onClick={() => deleteDoc(doc)}><Trash2 size={14} /></button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <article className="vehicle-summary-card" style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", position: "sticky", top: 24 }}>
            <div>
              <VehicleCardImage brand={selectedBrand} model={selectedModel} trim={trim.trim} />
              <div className="vehicle-summary-content" style={{ padding: "24px 24px 0" }}>
                <span className="mono-label">{selectedBrand}</span>
                <h3 style={{ fontSize: "1.5rem", margin: "4px 0 16px" }}>{selectedModel} {trim.trim}</h3>

                <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 24, padding: "16px", background: "rgba(255,255,255,0.5)", borderRadius: 12 }}>
                  <div style={{ position: "relative", width: 60, height: 60, flex: "none" }}>
                    <svg width="60" height="60" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="40" fill="transparent" stroke="rgba(15,23,42,0.1)" strokeWidth="12" />
                      <circle cx="50" cy="50" r="40" fill="transparent" stroke={calc.affordabilityScore >= 65 ? "#1d4ed8" : "#f43f5e"} strokeWidth="12" strokeDasharray={ringCircumference} strokeDashoffset={strokeDashoffset} strokeLinecap="round" style={{ transition: "stroke-dashoffset 0.5s ease-in-out", transform: "rotate(-90deg)", transformOrigin: "50% 50%" }} />
                    </svg>
                    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}><strong style={{ fontSize: "1rem" }}>{calc.affordabilityScore}</strong></div>
                  </div>
                  <div>
                    <strong style={{ display: "block", fontSize: "1.1rem" }}>Affordability Score</strong>
                    <span style={{ fontSize: "0.875rem", color: calc.affordabilityScore >= 65 ? "#1d4ed8" : "#f43f5e" }}>
                      {calc.stage === "Approved" ? <><CheckCircle2 size={14} style={{ display: "inline", marginBottom: 2 }} /> High Probability</> : <><Activity size={14} style={{ display: "inline", marginBottom: 2 }} /> Needs Review</>}
                    </span>
                  </div>
                </div>

                <div className="lease-figures">
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}><span>Market price</span><strong>{formatCurrency(calc.vehiclePrice)}</strong></div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}><span>Down payment</span><strong>{formatCurrency(calc.downPayment)}</strong></div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}><span>Interest estimate</span><strong>{formatCurrency(calc.totalInterest)}</strong></div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}><span>Total lease cost</span><strong>{formatCurrency(calc.totalLeaseCost)}</strong></div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16, paddingTop: 16, borderTop: "1px solid rgba(15,23,42,0.1)" }}>
                    <span style={{ color: "#1d4ed8" }}>{term} month lease</span>
                    <strong style={{ fontSize: "1.5rem", color: "#1d4ed8" }}>{formatPreciseCurrency(calc.monthlyPayment)}<span style={{ fontSize: "0.875rem", color: "#64748b" }}>/mo</span></strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="summary-actions" style={{ padding: 24, marginTop: "auto" }}>
              <button className="button-primary" onClick={applyForLease} disabled={leaseSubmitting || calc.affordabilityScore < 40} style={{ width: "100%", marginBottom: 12 }}>{leaseSubmitting ? "Submitting..." : "Apply Now"}</button>
              <button className="button-secondary" onClick={() => setShowCompareModal(true)} style={{ width: "100%" }}>Compare Scenarios</button>
              {leaseMessage ? <p className="action-feedback" style={{ fontSize: "0.875rem", textAlign: "center" }}>{leaseMessage}</p> : null}
            </div>
          </article>
        </div>
      </section>

      {advisorOpen && (
        <aside className="advisor-panel">
          <div className="advisor-header">
            <div><strong>Compass Advisor</strong><small>Leasing specialist</small></div>
            <button onClick={() => setAdvisorOpen(false)} aria-label="Close advisor"><X size={18} /></button>
          </div>
          <div className="advisor-chatlog">
            {chat.map((m) => <div key={m.id} className={`advisor-bubble ${m.role === "advisor" ? "advisor" : "user"}`}>{m.text}</div>)}
            {advisorTyping ? <div className="advisor-typing">Advisor is typing...</div> : null}
          </div>
          <div className="advisor-quick-actions">
            {["How can I improve affordability?", "What documents are required?", "Can you reduce my monthly payment?"].map((q) => (
              <button key={q} onClick={() => sendAdvisorMessage(q)}>{q}</button>
            ))}
          </div>
          <form className="advisor-input" onSubmit={(e) => { e.preventDefault(); sendAdvisorMessage(advisorInput); }}>
            <input value={advisorInput} onChange={(e) => setAdvisorInput(e.target.value)} placeholder="Ask about affordability, documents, or eligibility..." />
            <button type="submit" aria-label="Send"><Send size={16} /></button>
          </form>
        </aside>
      )}

      {!advisorOpen ? (
        <button className="advisor-fab" onClick={() => navigate("/support")}>
          <MessageCircle size={18} /> Talk to Advisor
        </button>
      ) : null}

      {showCompareModal ? (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.45)", backdropFilter: "blur(8px)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
          <div style={{ background: "#fff", border: "1px solid rgba(59,130,246,0.18)", borderRadius: 16, width: "100%", maxWidth: 900 }}>
            <div style={{ padding: 20, borderBottom: "1px solid rgba(59,130,246,0.18)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ margin: 0 }}>Leasing Scenarios</h3>
              <button onClick={() => setShowCompareModal(false)} style={{ background: "transparent", border: 0, fontSize: 20, cursor: "pointer" }}>&times;</button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, padding: 20 }}>
              {[
                { title: "Shorter Term", adjTerm: Math.max(24, term - 12), rec: false },
                { title: "Current", adjTerm: term, rec: true },
                { title: "Longer Term", adjTerm: Math.min(60, term + 12), rec: false }
              ].map((opt) => {
                const residualRate = opt.adjTerm <= 24 ? 0.56 : opt.adjTerm <= 36 ? 0.47 : opt.adjTerm <= 48 ? 0.39 : 0.31;
                const residualValue = trim.price * residualRate;
                const financed = Math.max(trim.price - calc.downPayment - residualValue, 0);
                const monthlyRate = calc.rate / 12;
                const monthlyCore = monthlyRate === 0 ? financed / opt.adjTerm : (financed * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -opt.adjTerm));
                const monthly = monthlyCore + trim.price * 0.0028 + trim.price * 0.0012;
                const total = calc.downPayment + monthly * opt.adjTerm;
                return (
                  <div key={opt.title} style={{ padding: 14, borderRadius: 12, border: opt.rec ? "1px solid #1d4ed8" : "1px solid rgba(59,130,246,0.18)", background: opt.rec ? "#eff6ff" : "#f8fafc" }}>
                    <strong>{opt.title}</strong>
                    <p style={{ margin: "8px 0" }}>{formatPreciseCurrency(monthly)}/mo</p>
                    <p style={{ margin: "4px 0", color: "#475569" }}>{opt.adjTerm} months</p>
                    <p style={{ margin: "4px 0", color: "#475569" }}>Total {formatCurrency(total)}</p>
                    <button className={opt.rec ? "button-primary" : "button-secondary"} style={{ width: "100%", marginTop: 10 }} onClick={() => { setTerm(opt.adjTerm); setShowCompareModal(false); }}>
                      Select
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
