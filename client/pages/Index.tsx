import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import {
  BarChart2,
  RefreshCw,
  Search,
  Eye,
  Activity,
  HeartPulse,
  Thermometer,
} from "lucide-react";

// Inline dataset per prompt
const DATA = {
  patients: [
    {
      id: "P001",
      sex: "F",
      age: 72,
      risk_score: 1.0,
      comorbid: { HTN: true, DM: true, CKD: false, COPD: false, HF: false },
      vitals: { SBP: 145, HR: 80, SpO2: 97, RR: 20 },
      labs: { creatinine: 1.3, glucose: 180, hba1c: 7.2, ldl: 95, hemoglobin: 14.0 },
      top_drivers: [
        { name: "Age", weight: 0.36 },
        { name: "Diabetes", weight: 0.25 },
        { name: "SBP > 140", weight: 0.15 },
        { name: "HbA1c > 7.0", weight: 0.12 },
        { name: "Hypertension", weight: 0.10 },
      ],
      explanation:
        "72 y/o with diabetes and hypertension. Elevated HbA1c and SBP add incremental risk. Multiple overlapping high-risk features drive maximal risk.",
    },
    {
      id: "P002",
      sex: "M",
      age: 55,
      risk_score: 0.19,
      comorbid: { HTN: true, DM: false, CKD: false, COPD: true, HF: false },
      vitals: { SBP: 130, HR: 78, SpO2: 96, RR: 18 },
      labs: { creatinine: 1.2, glucose: 120, hba1c: 6.0, ldl: 110, hemoglobin: 13.5 },
      top_drivers: [
        { name: "Age", weight: 0.29 },
        { name: "Hypertension", weight: 0.10 },
      ],
      explanation:
        "Age is a modest contributor. No diabetes/CKD/HF. Hypertension adds a small increment; overall risk remains low.",
    },
    {
      id: "P003",
      sex: "M",
      age: 70,
      risk_score: 1.0,
      comorbid: { HTN: true, DM: true, CKD: true, COPD: false, HF: true },
      vitals: { SBP: 138, HR: 95, SpO2: 96, RR: 20 },
      labs: { creatininine: 1.8 as any, glucose: 190, hba1c: 7.5, ldl: 115, hemoglobin: 13.0 } as any,
      top_drivers: [
        { name: "Heart failure", weight: 0.40 },
        { name: "CKD", weight: 0.28 },
        { name: "Age", weight: 0.33 },
        { name: "Diabetes", weight: 0.25 },
        { name: "HR > 90", weight: 0.10 },
      ],
      explanation:
        "Heart failure + CKD with advanced age; diabetes and tachycardia add risk. Multiple high-impact comorbidities drive very high risk.",
    },
    {
      id: "P004",
      sex: "F",
      age: 45,
      risk_score: 0.13,
      comorbid: { HTN: false, DM: false, CKD: false, COPD: true, HF: false },
      vitals: { SBP: 125, HR: 82, SpO2: 96, RR: 16 },
      labs: { creatinine: 1.1, glucose: 140, hba1c: 6.5, ldl: 90, hemoglobin: 14.8 },
      top_drivers: [
        { name: "Age", weight: 0.23 },
        { name: "COPD", weight: 0.10 },
      ],
      explanation:
        "Moderate age-related risk with COPD as a minor factor. Absence of diabetes/CKD/HF keeps risk low.",
    },
    {
      id: "P005",
      sex: "M",
      age: 80,
      risk_score: 1.0,
      comorbid: { HTN: true, DM: true, CKD: true, COPD: false, HF: true },
      vitals: { SBP: 150, HR: 85, SpO2: 90, RR: 20 },
      labs: { creatinine: 1.9, glucose: 200, hba1c: 8.0, ldl: 120, hemoglobin: 13.2 },
      top_drivers: [
        { name: "Age", weight: 0.40 },
        { name: "Heart failure", weight: 0.40 },
        { name: "CKD", weight: 0.28 },
        { name: "SpO2 < 92%", weight: 0.25 },
        { name: "Diabetes", weight: 0.25 },
      ],
      explanation:
        "Oldest in the cohort with HF + CKD, hypoxemia and diabetes. Strong drivers interact to yield highest risk.",
    },
    {
      id: "P006",
      sex: "F",
      age: 49,
      risk_score: 0.30,
      comorbid: { HTN: false, DM: true, CKD: false, COPD: false, HF: false },
      vitals: { SBP: 138, HR: 79, SpO2: 96, RR: 19 },
      labs: { creatinine: 1.4, glucose: 150, hba1c: 7.0, ldl: 100, hemoglobin: 14.0 },
      top_drivers: [
        { name: "Age", weight: 0.25 },
        { name: "Diabetes", weight: 0.25 },
        { name: "HbA1c > 7.0 (borderline)", weight: 0.12 },
      ],
      explanation:
        "Moderate risk mainly from age + diabetes. HbA1c borderline. Sits at the low–moderate threshold.",
    },
  ],
} as const;

function riskLabel(score: number): "Low" | "Moderate" | "High" {
  if (score >= 0.7) return "High";
  if (score >= 0.3) return "Moderate";
  return "Low";
}

function formatPct(n: number) {
  return `${(n * 100).toFixed(0)}%`;
}

function mean(nums: number[]) {
  return nums.reduce((a, b) => a + b, 0) / (nums.length || 1);
}

function median(nums: number[]) {
  const s = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

function download(filename: string, text: string) {
  const el = document.createElement("a");
  el.setAttribute("href", "data:text/csv;charset=utf-8," + encodeURIComponent(text));
  el.setAttribute("download", filename);
  el.style.display = "none";
  document.body.appendChild(el);
  el.click();
  document.body.removeChild(el);
}

export default function Index() {
  const [query, setQuery] = useState("");
  const [risk, setRisk] = useState<"All" | "Low" | "Moderate" | "High">("All");
  const [openId, setOpenId] = useState<string | null>(null);

  const patients = DATA.patients;

  const stats = useMemo(() => {
    const ages = patients.map((p) => p.age);
    const labelCounts = { Low: 0, Moderate: 0, High: 0 } as Record<string, number>;
    const sex = { M: 0, F: 0 } as Record<string, number>;
    let high = 0;
    patients.forEach((p) => {
      const lbl = riskLabel(p.risk_score);
      labelCounts[lbl]++;
      if (lbl === "High") high++;
      sex[p.sex] = (sex[p.sex] || 0) + 1;
    });
    const cohort = patients.length;
    return {
      cohort,
      sex,
      ages: {
        mean: mean(ages),
        median: median(ages),
        range: [Math.min(...ages), Math.max(...ages)] as [number, number],
      },
      riskDist: labelCounts,
      highShare: { n: high, pct: high / cohort },
    };
  }, [patients]);

  const globalDrivers = useMemo(() => {
    const map: Record<string, number> = {
      "Diabetes mellitus": 0,
      "Heart failure": 0,
      CKD: 0,
      "Advanced age": 0,
      "Hypoxemia (SpO2 < 92%)": 0,
      "Elevated HbA1c (≥ 7.0%)": 0,
      "Elevated creatinine (>1.5 mg/dL)": 0,
    };
    for (const p of patients) {
      for (const d of p.top_drivers) {
        const n = d.name.toLowerCase();
        if (n.includes("diabetes")) map["Diabetes mellitus"] += d.weight;
        else if (n.includes("heart failure")) map["Heart failure"] += d.weight;
        else if (n === "ckd") map["CKD"] += d.weight;
        else if (n.startsWith("age")) map["Advanced age"] += d.weight;
        else if (n.includes("spo2")) map["Hypoxemia (SpO2 < 92%)"] += d.weight;
        else if (n.includes("hba1c")) map["Elevated HbA1c (≥ 7.0%)"] += d.weight;
      }
      const cr = (p.labs as any).creatinine ?? (p.labs as any).creatininine;
      if (typeof cr === "number" && cr > 1.5) {
        // No explicit local driver name given; keep as 0 per prompt's derivation rule.
      }
    }
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .map(([name, total]) => ({ name, total }));
  }, [patients]);

  const prevalence = useMemo(() => {
    const keys = ["HTN", "DM", "CKD", "COPD", "HF"] as const;
    const out: Record<(typeof keys)[number], number> = {
      HTN: 0,
      DM: 0,
      CKD: 0,
      COPD: 0,
      HF: 0,
    };
    for (const p of patients) keys.forEach((k) => (out[k] += p.comorbid[k] ? 1 : 0));
    return keys.map((k) => ({ k, pct: out[k] / patients.length }));
  }, [patients]);

  const means = useMemo(() => {
    const vitals = { SBP: [] as number[], HR: [] as number[], SpO2: [] as number[], RR: [] as number[] };
    const labs = { creatinine: [] as number[], glucose: [] as number[], hba1c: [] as number[], ldl: [] as number[], hemoglobin: [] as number[] };
    for (const p of patients) {
      vitals.SBP.push(p.vitals.SBP);
      vitals.HR.push(p.vitals.HR);
      vitals.SpO2.push(p.vitals.SpO2);
      vitals.RR.push(p.vitals.RR);
      const cr = (p.labs as any).creatinine ?? (p.labs as any).creatininine;
      labs.creatinine.push(cr);
      labs.glucose.push((p.labs as any).glucose);
      labs.hba1c.push((p.labs as any).hba1c);
      labs.ldl.push((p.labs as any).ldl);
      labs.hemoglobin.push((p.labs as any).hemoglobin);
    }
    return {
      vitals: {
        SBP: mean(vitals.SBP),
        HR: mean(vitals.HR),
        SpO2: mean(vitals.SpO2),
        RR: mean(vitals.RR),
      },
      labs: {
        creatinine: mean(labs.creatinine),
        glucose: mean(labs.glucose),
        hba1c: mean(labs.hba1c),
        ldl: mean(labs.ldl),
        hemoglobin: mean(labs.hemoglobin),
      },
    };
  }, [patients]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return patients.filter((p) => {
      const idOk = !q || p.id.toLowerCase().includes(q);
      const riskOk = risk === "All" || riskLabel(p.risk_score) === risk;
      return idOk && riskOk;
    });
  }, [patients, query, risk]);

  const exportCsv = () => {
    const headers = [
      "id",
      "sex",
      "age",
      "risk_score",
      "risk_label",
      "HTN",
      "DM",
      "CKD",
      "COPD",
      "HF",
      "SBP",
      "HR",
      "SpO2",
      "RR",
      "creatinine",
      "glucose",
      "hba1c",
      "ldl",
      "hemoglobin",
    ];
    const rows = filtered.map((p) => {
      const cr = (p.labs as any).creatinine ?? (p.labs as any).creatininine;
      return [
        p.id,
        p.sex,
        String(p.age),
        p.risk_score.toFixed(2),
        riskLabel(p.risk_score),
        p.comorbid.HTN ? "true" : "false",
        p.comorbid.DM ? "true" : "false",
        p.comorbid.CKD ? "true" : "false",
        p.comorbid.COPD ? "true" : "false",
        p.comorbid.HF ? "true" : "false",
        String(p.vitals.SBP),
        String(p.vitals.HR),
        String(p.vitals.SpO2),
        String(p.vitals.RR),
        String(cr),
        String((p.labs as any).glucose),
        String((p.labs as any).hba1c),
        String((p.labs as any).ldl),
        String((p.labs as any).hemoglobin),
      ];
    });
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    download("patients.csv", csv);
  };

  const maxBar = Math.max(
    stats.riskDist.Low,
    stats.riskDist.Moderate,
    stats.riskDist.High,
  );

  const openPatient = patients.find((p) => p.id === openId) || null;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left column */}
      <div className="lg:col-span-8 space-y-6">
        {/* Global search + bell */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Input placeholder="Search" className="pl-10 h-12 rounded-xl shadow-sm" aria-label="Search" />
            <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          </div>
          <Button variant="outline" className="rounded-full h-12 w-12 p-0">🔔</Button>
        </div>

        {/* Hero card */}
        <Card className="overflow-hidden border-indigo-100 bg-gradient-to-r from-indigo-400 to-violet-400 text-white">
          <CardContent className="p-6">
            <div className="grid gap-6 md:grid-cols-2 items-center">
              <div>
                <p className="text-sm/6 opacity-90">Dashboard</p>
                <h2 className="mt-1 text-2xl font-semibold">Good Morning, Clinician</h2>
                <p className="mt-1 text-sm/6 opacity-90">Let's care with your health</p>
                <Button
                  variant="secondary"
                  className="mt-4 bg-white text-indigo-700 hover:bg-white/90"
                  onClick={() => document.getElementById('patients-heading')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  Connect To Doctor
                </Button>
              </div>
              <div className="relative h-32 md:h-40">
                <div className="absolute right-6 top-2 h-24 w-24 rounded-full bg-white/20" />
                <div className="absolute right-16 bottom-2 h-16 w-16 rounded-full bg-white/10" />
                <div className="absolute right-0 top-6 h-10 w-10 rounded-md rotate-12 bg-rose-400/80" />
                <div className="absolute right-24 top-10 h-10 w-10 rounded-md -rotate-12 bg-amber-300/80" />
                <div className="absolute right-14 top-24 h-8 w-8 rounded-md rotate-6 bg-sky-300/80" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Top Summary */}
        <section aria-labelledby="summary-heading" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 id="summary-heading" className="text-lg font-semibold">
              Cohort Overview
            </h2>
            <Button variant="outline" size="sm" onClick={() => window.location.reload()}>
              <RefreshCw className="h-4 w-4" aria-hidden /> Refresh
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="border-sky-100 bg-sky-50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-muted-foreground">
                  Cohort size
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-2xl font-semibold text-sky-800">{stats.cohort}</p>
              </CardContent>
            </Card>
            <Card className="border-emerald-100 bg-emerald-50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-muted-foreground">Sex split</CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-2xl font-semibold text-emerald-800">
                  {stats.sex.M} M / {stats.sex.F} F
                </p>
              </CardContent>
            </Card>
            <Card className="border-amber-100 bg-amber-50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-muted-foreground">Age summary</CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-sm">Mean {stats.ages.mean.toFixed(1)}</p>
                <p className="text-sm">Median {stats.ages.median.toFixed(1)}</p>
                <p className="text-sm">Range {stats.ages.range[0]}–{stats.ages.range[1]}</p>
              </CardContent>
            </Card>
            <Card className="border-rose-100 bg-rose-50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-muted-foreground">High-risk share</CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-2xl font-semibold text-rose-800">
                  {formatPct(stats.highShare.pct)}
                </p>
                <p className="text-sm text-muted-foreground">
                  {stats.highShare.n} of {stats.cohort}
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Risk Distribution + Top Drivers */}
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <BarChart2 className="h-5 w-5 text-muted-foreground" /> Risk distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4 items-end h-40">
                {[
                  { label: "Low (<0.30)", value: stats.riskDist.Low, color: "bg-green-500" },
                  { label: "Moderate (0.30–0.69)", value: stats.riskDist.Moderate, color: "bg-amber-500" },
                  { label: "High (≥0.70)", value: stats.riskDist.High, color: "bg-red-500" },
                ].map((b) => (
                  <div key={b.label} className="flex flex-col items-center gap-2">
                    <div
                      className={`w-full rounded-md ${b.color}`}
                      style={{ height: `${(b.value / (maxBar || 1)) * 100}%` }}
                      aria-label={`${b.label}: ${b.value}`}
                    />
                    <div className="text-center">
                      <div className="text-sm font-medium">{b.value}</div>
                      <div className="text-xs text-muted-foreground">{b.label}</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">Top drivers (global)</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-2">
                {globalDrivers.map((d, i) => (
                  <li key={d.name} className="flex items-center justify-between rounded-md border p-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground w-5 text-right">{i + 1}</span>
                      <span className="font-medium">{d.name}</span>
                    </div>
                    <span className="text-sm tabular-nums">{d.total.toFixed(2)}</span>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        </section>

        {/* Prevalence + Means */}
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="text-base">Comorbidity prevalence</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {prevalence.map((row) => (
                <div key={row.k} className="flex items-center justify-between">
                  <span className="text-sm">{row.k}</span>
                  <span className="text-sm font-medium">{formatPct(row.pct)}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">Mean vitals & labs</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <StatPill label="SBP" value={`${means.vitals.SBP.toFixed(1)}`} unit="mmHg" icon={<Activity className="h-4 w-4" />} />
                <StatPill label="HR" value={`${means.vitals.HR.toFixed(1)}`} unit="bpm" icon={<HeartPulse className="h-4 w-4" />} />
                <StatPill label="SpO2" value={`${means.vitals.SpO2.toFixed(1)}`} unit="%" icon={<Thermometer className="h-4 w-4" />} />
                <StatPill label="RR" value={`${means.vitals.RR.toFixed(1)}`} unit="/min" icon={<Thermometer className="h-4 w-4" />} />
                <StatPill label="Creatinine" value={`${means.labs.creatinine.toFixed(2)}`} unit="mg/dL" />
                <StatPill label="Glucose" value={`${means.labs.glucose.toFixed(1)}`} unit="mg/dL" />
                <StatPill label="HbA1c" value={`${means.labs.hba1c.toFixed(1)}`} unit="%" />
                <StatPill label="LDL" value={`${means.labs.ldl.toFixed(1)}`} unit="mg/dL" />
                <StatPill label="Hemoglobin" value={`${means.labs.hemoglobin.toFixed(1)}`} unit="g/dL" />
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Search/Filter/Export */}
        <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 items-center gap-2">
            <div className="relative w-full max-w-xs">
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by Patient ID (e.g., P003)"
                aria-label="Search by Patient ID"
                className="pl-9"
              />
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            </div>
            <Select value={risk} onValueChange={(v) => setRisk(v as any)}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Risk label" />
              </SelectTrigger>
              <SelectContent>
                {(["All", "Low", "Moderate", "High"] as const).map((r) => (
                  <SelectItem key={r} value={r}>
                    {r}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button variant="secondary" onClick={exportCsv} className="w-full sm:w-auto">
            Export CSV
          </Button>
        </section>

        {/* Patient Table */}
        <section aria-labelledby="patients-heading">
          <h2 id="patients-heading" className="sr-only">
            Patients
          </h2>
          <Card className="bg-slate-50 border-slate-200">
            <CardContent className="p-0 bg-slate-50">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Sex</TableHead>
                    <TableHead>Age</TableHead>
                    <TableHead>Risk score</TableHead>
                    <TableHead>Risk label</TableHead>
                    <TableHead>Comorbidities</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((p) => {
                    const lbl = riskLabel(p.risk_score);
                    return (
                      <TableRow key={p.id} className="bg-white">
                        <TableCell className="font-medium">{p.id}</TableCell>
                        <TableCell>{p.sex}</TableCell>
                        <TableCell>{p.age}</TableCell>
                        <TableCell className="tabular-nums">{p.risk_score.toFixed(2)}</TableCell>
                        <TableCell>
                          <RiskPill label={lbl} />
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {Object.entries(p.comorbid)
                              .filter(([, v]) => v)
                              .map(([k]) => (
                                <Badge key={k} variant="secondary" className="px-2 py-0.5">
                                  {k}
                                </Badge>
                              ))}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Sheet open={openId === p.id} onOpenChange={(o) => setOpenId(o ? p.id : null)}>
                            <SheetTrigger asChild>
                              <Button variant="outline" size="sm">
                                <Eye className="h-4 w-4" /> View
                              </Button>
                            </SheetTrigger>
                            <SheetContent side="right" className="sm:max-w-lg">
                              <SheetHeader>
                                <SheetTitle>Patient {p.id} – Detail</SheetTitle>
                                <SheetDescription>
                                  Explanation: {p.explanation}
                                </SheetDescription>
                              </SheetHeader>
                              <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2">
                                <div className="space-y-4">
                                  <h3 className="text-sm font-semibold">Snapshot</h3>
                                  <div className="grid grid-cols-2 gap-2 text-sm">
                                    <span className="text-muted-foreground">Sex</span>
                                    <span className="font-medium">{p.sex}</span>
                                    <span className="text-muted-foreground">Age</span>
                                    <span className="font-medium">{p.age}</span>
                                    <span className="text-muted-foreground">SBP</span>
                                    <span className="font-medium">{p.vitals.SBP}</span>
                                    <span className="text-muted-foreground">HR</span>
                                    <span className="font-medium">{p.vitals.HR}</span>
                                    <span className="text-muted-foreground">SpO2</span>
                                    <span className="font-medium">{p.vitals.SpO2}</span>
                                    <span className="text-muted-foreground">RR</span>
                                    <span className="font-medium">{p.vitals.RR}</span>
                                    <span className="text-muted-foreground">Creatinine</span>
                                    <span className="font-medium">{String((p.labs as any).creatinine ?? (p.labs as any).creatininine)}</span>
                                    <span className="text-muted-foreground">Glucose</span>
                                    <span className="font-medium">{(p.labs as any).glucose}</span>
                                    <span className="text-muted-foreground">HbA1c</span>
                                    <span className="font-medium">{(p.labs as any).hba1c}</span>
                                    <span className="text-muted-foreground">LDL</span>
                                    <span className="font-medium">{(p.labs as any).ldl}</span>
                                    <span className="text-muted-foreground">Hemoglobin</span>
                                    <span className="font-medium">{(p.labs as any).hemoglobin}</span>
                                  </div>
                                </div>
                                <div className="space-y-4">
                                  <div className="flex items-center justify-between">
                                    <RiskPill label={lbl} />
                                    <span className="text-sm tabular-nums">Score: {p.risk_score.toFixed(2)}</span>
                                  </div>
                                  <div>
                                    <h3 className="text-sm font-semibold">Top drivers (local)</h3>
                                    <ul className="mt-2 space-y-1">
                                      {p.top_drivers.map((d) => (
                                        <li key={d.name} className="flex items-center justify-between rounded border p-2 text-sm">
                                          <span>{d.name}</span>
                                          <span className="tabular-nums">{d.weight.toFixed(2)}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                  <div>
                                    <h3 className="text-sm font-semibold">Next best actions</h3>
                                    <ul className="mt-2 list-disc pl-5 text-sm">
                                      {(
                                        lbl === "High"
                                          ? [
                                              "Telefollow-up 24–48h",
                                              "Medication review",
                                              "Home-monitoring escalation (BP/HR/SpO2/weight)",
                                              "Care-team outreach",
                                            ]
                                          : lbl === "Moderate"
                                          ? [
                                              "Teleconsult 3–7 days",
                                              "Titrate lifestyle goals",
                                              "Check med adherence & refill risk",
                                            ]
                                          : [
                                              "Maintain routine follow-up",
                                              "Reinforce self-management goals",
                                              "Continue periodic labs/vitals",
                                            ]
                                      ).map((a) => (
                                        <li key={a}>{a}</li>
                                      ))}
                                    </ul>
                                  </div>
                                  <div className="pt-2">
                                    <SheetClose asChild>
                                      <Button variant="secondary" className="w-full">Close</Button>
                                    </SheetClose>
                                  </div>
                                </div>
                              </div>
                            </SheetContent>
                          </Sheet>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </section>
      </div>

      {/* Right column */}
      <aside className="lg:col-span-4 space-y-6">
        <Card className="bg-gradient-to-r from-indigo-100 to-violet-100 border-indigo-100">
          <CardContent className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-indigo-200 text-indigo-800 grid place-content-center font-semibold">JT</div>
              <div>
                <div className="font-medium">Jared Terry</div>
                <div className="text-xs text-muted-foreground">Clinician</div>
              </div>
            </div>
            <Button size="sm" variant="secondary">View</Button>
          </CardContent>
        </Card>
        <Card className="bg-indigo-50 border-indigo-100">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">December 2022</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border border-indigo-100">
              {/* lightweight calendar look without heavy logic */}
              <div className="grid grid-cols-7 gap-1 p-3 text-center text-xs text-muted-foreground">
                {["S","M","T","W","T","F","S"].map(d=> <div key={d} className="font-medium">{d}</div>)}
                {Array.from({length:31},(_,i)=>i+1).map(d=> (
                  <div key={d} className={`rounded-md p-2 ${d===12? 'bg-indigo-600 text-white': 'hover:bg-accent'}`}>{d}</div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-emerald-50 border-emerald-100">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Medicine</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="rounded-lg border bg-white p-3">
              <div className="font-medium">Paracetamol</div>
              <div className="text-xs text-muted-foreground">2 times per day, after eating</div>
            </div>
            <div className="rounded-lg border bg-white p-3">
              <div className="font-medium">Antihistamine</div>
              <div className="text-xs text-muted-foreground">Once per day, after eating</div>
            </div>
          </CardContent>
        </Card>
      </aside>
    </div>
  );
}

function RiskPill({ label }: { label: "Low" | "Moderate" | "High" }) {
  const style =
    label === "High"
      ? "bg-red-100 text-red-800 border-red-200"
      : label === "Moderate"
      ? "bg-amber-100 text-amber-800 border-amber-200"
      : "bg-green-100 text-green-800 border-green-200";
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${style}`}>
      {label}
    </span>
  );
}

function StatPill({ label, value, unit, icon }: { label: string; value: string; unit?: string; icon?: React.ReactNode }) {
  return (
    <div className="rounded-lg border bg-white p-3">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span className="font-medium">{label}</span>
        {icon}
      </div>
      <div className="mt-2 text-lg font-semibold">
        {value} {unit ? <span className="text-sm text-muted-foreground">{unit}</span> : null}
      </div>
    </div>
  );
}
