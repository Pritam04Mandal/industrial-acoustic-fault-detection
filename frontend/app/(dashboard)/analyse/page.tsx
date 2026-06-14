"use client";
import { useState, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { TopBar } from "@/components/topbar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SectionTitle } from "@/components/ui/section-title";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Icon } from "@/components/icons";
import { ConfidenceRing, Waveform } from "@/components/charts";
import { predict, type PredictResult } from "@/lib/api";

interface FileInfo { name: string; size: number; }

const machineIds: Record<string, string> = {
  Fan: "FAN-A03", Pump: "PMP-B12", Slider: "SLD-C07", Valve: "VLV-D04",
};

export default function AnalysePage() {
  const [machineType, setMachineType] = useState("Fan");
  const [fileInfo,    setFileInfo]    = useState<FileInfo | null>(null);
  const [fileObj,     setFileObj]     = useState<File | null>(null);
  const [dragOver,    setDragOver]    = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const mutation = useMutation({
    mutationFn: ({ file, machine }: { file: File; machine: string }) =>
      predict(file, machine.toLowerCase()),
  });

  const result: PredictResult | undefined = mutation.data;
  const isAbn    = result?.label === "ABNORMAL";
  const resColor = isAbn ? "#ef4444" : "#22c55e";

  const pickFile = (f: File) => {
    setFileInfo({ name: f.name, size: f.size });
    setFileObj(f);
    mutation.reset();
  };

  const onPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (f) pickFile(f);
  };
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false);
    const f = e.dataTransfer.files?.[0]; if (f) pickFile(f);
  };

  const runAnalysis = () => {
    if (!fileObj) return;
    mutation.mutate({ file: fileObj, machine: machineType });
  };

  const clearFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFileInfo(null); setFileObj(null); mutation.reset();
    if (inputRef.current) inputRef.current.value = "";
  };

  const analyzing = mutation.isPending;

  return (
    <>
      <TopBar title="Acoustic Analysis" subtitle="Inference pipeline · EfficientNetB0"/>
      <div className="px-8 pt-6 pb-12">

        {/* Page header */}
        <div className="flex items-end justify-between mb-6">
          <div>
            <h1 className="text-[22px] font-semibold tracking-tight">Run Machine Analysis</h1>
            <p className="text-[12.5px] mt-0.5" style={{ color: "var(--muted)" }}>
              Upload an acoustic sample to classify equipment health using the on-prem inference model.
            </p>
          </div>
          <div className="flex items-center gap-2 h-9 px-3 rounded-[5px] text-[11.5px] mono whitespace-nowrap"
            style={{ background: "var(--panel)", border: "1px solid var(--border)", color: "var(--muted)" }}>
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#22c55e", boxShadow: "0 0 6px #22c55e" }}/>
            Model: <span style={{ color: "var(--text)" }}>efficientnetb0-mimii-final</span>
            <span style={{ color: "var(--border-2)" }}>│</span>
            <span>sr=22050 · n_mels=128</span>
          </div>
        </div>

        <div className="grid gap-5" style={{ gridTemplateColumns: "1fr 1.05fr" }}>

          {/* ── LEFT: Input ── */}
          <Card className="rounded-[6px]" style={{ background: "var(--panel)", border: "1px solid var(--border)" }}>
            <CardContent className="p-5">
              <SectionTitle icon="upload" title="Input" subtitle="Step 1 of 2"/>

              {/* Machine selector */}
              <div className="mb-5">
                <div className="text-[10.5px] mono uppercase tracking-[0.16em] mb-2" style={{ color: "var(--muted)" }}>
                  Machine type
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {(["Fan", "Pump", "Slider", "Valve"] as const).map(m => {
                    const active = m === machineType;
                    return (
                      <Button key={m} variant="outline" onClick={() => setMachineType(m)}
                        className="flex flex-col items-center justify-center py-3 h-auto rounded-[5px] gap-1.5"
                        style={{
                          background: active ? "rgba(59,130,246,.1)" : "var(--panel-2)",
                          border: `1px solid ${active ? "rgba(59,130,246,.45)" : "var(--border)"}`,
                          color: active ? "var(--text)" : "var(--muted)",
                          boxShadow: active ? "inset 0 0 0 1px rgba(59,130,246,.15),0 0 16px rgba(59,130,246,.1)" : "",
                        }}>
                        <Icon name={m.toLowerCase()} size={20}/>
                        <span className="text-[12px] font-medium">{m}</span>
                        <span className="text-[9.5px] mono" style={{ color: active ? "var(--accent-2)" : "var(--dim)" }}>
                          {machineIds[m]}
                        </span>
                      </Button>
                    );
                  })}
                </div>
              </div>

              {/* Drop zone */}
              <div>
                <div className="text-[10.5px] mono uppercase tracking-[0.16em] mb-2" style={{ color: "var(--muted)" }}>
                  Audio sample · .wav
                </div>
                <div
                  onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={onDrop}
                  onClick={() => inputRef.current?.click()}
                  className={`dropzone ${dragOver ? "active" : ""} rounded-[6px] grid-bg cursor-pointer`}
                  style={{ border: `1.5px dashed ${dragOver ? "rgba(59,130,246,.7)" : "var(--border-2)"}`, padding: "32px 20px", transition: "border-color .15s" }}>
                  <input ref={inputRef} type="file" accept=".wav" hidden onChange={onPick}/>
                  <div className="flex flex-col items-center text-center">
                    <div className="w-12 h-12 rounded-[6px] flex items-center justify-center mb-3"
                      style={{ background: "rgba(59,130,246,.1)", border: "1px solid rgba(59,130,246,.3)", color: "#60a5fa" }}>
                      <Icon name="upload" size={22}/>
                    </div>
                    <div className="text-[14px] font-semibold mb-1">Drop .wav file here</div>
                    <div className="text-[11.5px]" style={{ color: "var(--muted)" }}>
                      or click to browse · max 25 MB · 22050 Hz mono recommended
                    </div>
                  </div>
                  {fileInfo && (
                    <div className="mt-5 rounded-[5px] p-3" style={{ background: "var(--panel-2)", border: "1px solid var(--border)" }}>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-[4px] flex items-center justify-center"
                          style={{ background: "rgba(59,130,246,.12)", color: "#60a5fa", boxShadow: "inset 0 0 0 1px rgba(59,130,246,.3)" }}>
                          <Icon name="file-audio" size={16}/>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-[12.5px] font-medium truncate">{fileInfo.name}</div>
                          <div className="text-[10.5px] mono" style={{ color: "var(--muted)" }}>
                            {(fileInfo.size / 1024).toFixed(1)} KB · .wav
                          </div>
                        </div>
                        <Button variant="ghost" size="icon" onClick={clearFile}
                          className="w-7 h-7 rounded-[4px]"
                          style={{ background: "var(--surface-hover)", border: "1px solid var(--border)", color: "var(--muted)" }}>
                          <Icon name="x" size={13}/>
                        </Button>
                      </div>
                      <div className="mt-3 px-1"><Waveform seed={9} color="#60a5fa" height={40}/></div>
                    </div>
                  )}
                </div>
              </div>

              {/* Error banner */}
              {mutation.isError && (
                <div className="mt-3 px-3 py-2 rounded-[5px] text-[12px] mono"
                  style={{ background: "rgba(239,68,68,.1)", border: "1px solid rgba(239,68,68,.3)", color: "#ef4444" }}>
                  <span className="font-semibold">Error: </span>
                  {(mutation.error as Error).message}
                </div>
              )}

              {/* Analyse button */}
              <div className="flex items-center gap-3 mt-5">
                <Button disabled={!fileInfo || analyzing} onClick={runAnalysis}
                  className="flex-1 h-11 rounded-[5px] text-[13px] font-semibold gap-2"
                  style={{
                    background: fileInfo ? "linear-gradient(180deg,#2563eb,#1d4ed8)" : "var(--panel-2)",
                    color: fileInfo ? "#fff" : "var(--dim)",
                    border: `1px solid ${fileInfo ? "#1d4ed8" : "var(--border)"}`,
                    boxShadow: fileInfo ? "0 0 16px rgba(59,130,246,.35),inset 0 1px 0 rgba(255,255,255,.15)" : "",
                    cursor: fileInfo ? "pointer" : "not-allowed",
                  }}>
                  {analyzing
                    ? <><span className="w-3.5 h-3.5 rounded-full border-2 border-white/30 border-t-white" style={{ animation: "spin 1s linear infinite" }}/> Analysing…</>
                    : <><Icon name="analyse" size={15}/> Analyse Sample</>}
                </Button>
                <Button variant="outline" size="icon" onClick={() => mutation.reset()}
                  className="h-11 w-11 rounded-[5px]"
                  style={{ background: "transparent", border: "1px solid var(--border)", color: "var(--muted)" }}>
                  <Icon name="refresh" size={13}/>
                </Button>
              </div>

              <Separator className="mt-5" style={{ background: "var(--border)", opacity: 0.5 }}/>
              <div className="grid grid-cols-3 gap-3 pt-4">
                {[
                  { l: "Sample rate", v: "22050 Hz" },
                  { l: "Mel bands",   v: "128"      },
                  { l: "Clip length", v: "5.0 s"    },
                ].map((x, i) => (
                  <div key={i}>
                    <div className="text-[10px] mono uppercase tracking-[0.16em]" style={{ color: "var(--dim)" }}>{x.l}</div>
                    <div className="text-[12px] mono mt-0.5">{x.v}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* ── RIGHT: Result ── */}
          <Card className="rounded-[6px]" style={{ background: "var(--panel)", border: "1px solid var(--border)" }}>
            <CardContent className="p-5">
              <SectionTitle icon="shield" title="Result"
                subtitle={result ? `Inferred · ${machineType}` : "Step 2 of 2"}
                right={result && (
                  <Button variant="ghost" size="sm" className="h-7 px-2.5 text-[11px] mono rounded-[4px] gap-1.5 whitespace-nowrap"
                    style={{ background: "rgba(59,130,246,.1)", color: "var(--accent-2)", border: "1px solid rgba(59,130,246,.3)" }}>
                    <Icon name="download" size={12}/> Save report
                  </Button>
                )}/>

              {!fileInfo ? (
                <div className="flex flex-col items-center justify-center text-center py-16 grid-bg rounded-[6px]"
                  style={{ background: "var(--panel-2)", border: "1px dashed var(--border)" }}>
                  <div className="w-14 h-14 rounded-full flex items-center justify-center mb-4"
                    style={{ background: "var(--surface-hover)", border: "1px solid var(--border)" }}>
                    <Icon name="wave" size={22} style={{ color: "var(--dim)" }}/>
                  </div>
                  <div className="text-[14px] font-medium">Upload a file to see results</div>
                  <div className="text-[12px] mt-1" style={{ color: "var(--muted)" }}>
                    Inference output, probabilities and spectrogram will appear here.
                  </div>
                </div>
              ) : (
                <div>
                  {/* Verdict */}
                  <div className="flex items-center gap-5 mb-5">
                    <ConfidenceRing value={result?.confidence ?? 0} color={result ? resColor : "var(--muted)"} size={150}
                      label={analyzing ? "ANALYZING" : result ? "CONFIDENCE" : "READY"}/>
                    <div className="flex-1">
                      <div className="text-[10px] mono uppercase tracking-[0.18em] mb-1.5" style={{ color: "var(--dim)" }}>Verdict</div>
                      <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-[5px] mono text-[16px] font-bold tracking-wider ${result && isAbn ? "faulty-pulse" : ""}`}
                        style={{
                          background: result ? (isAbn ? "rgba(239,68,68,.12)" : "rgba(34,197,94,.12)") : "rgba(156,163,175,.08)",
                          color: result ? resColor : "var(--muted)",
                          boxShadow: result ? `inset 0 0 0 1px ${resColor}55` : "inset 0 0 0 1px var(--border)",
                        }}>
                        <span className="w-2 h-2 rounded-full" style={{ background: result ? resColor : "var(--dim)", boxShadow: result ? `0 0 8px ${resColor}` : "" }}/>
                        {analyzing ? "PROCESSING…" : (result?.label ?? "READY")}
                      </div>
                      <div className="text-[11.5px] mt-2.5" style={{ color: "var(--muted)" }}>
                        {result
                          ? (isAbn ? "Acoustic signature deviates from baseline. Recommend inspection." : "Sample matches baseline acoustic profile. No action required.")
                          : analyzing ? "Running mel-spectrogram → EfficientNetB0 inference…" : "Press Analyse to classify the uploaded sample."}
                      </div>
                      <Separator className="my-3" style={{ background: "var(--border)", opacity: 0.5 }}/>
                      <div className="grid grid-cols-3 gap-3">
                        {[
                          { l: "Abnormal", v: result ? `${result.abnormal_prob.toFixed(1)}%` : "—" },
                          { l: "Normal",   v: result ? `${result.normal_prob.toFixed(1)}%`   : "—" },
                          { l: "Threshold", v: "0.50" },
                        ].map((x, i) => (
                          <div key={i}>
                            <div className="text-[9.5px] mono uppercase tracking-[0.14em]" style={{ color: "var(--dim)" }}>{x.l}</div>
                            <div className="text-[12px] mono mt-0.5 tabular-nums">{x.v}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Probability bars */}
                  <div className="rounded-[6px] p-4 mb-5" style={{ background: "var(--panel-2)", border: "1px solid var(--border)" }}>
                    <div className="text-[10.5px] mono uppercase tracking-[0.16em] mb-3" style={{ color: "var(--muted)" }}>
                      Probability breakdown
                    </div>
                    <div className="space-y-3">
                      <ProgressBar value={result?.normal_prob   ?? 0} color="#22c55e" animated height={8} label="Normal"/>
                      <ProgressBar value={result?.abnormal_prob ?? 0} color="#ef4444" animated height={8} label="Abnormal"/>
                    </div>
                  </div>

                  {/* Mel spectrogram */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="text-[10.5px] mono uppercase tracking-[0.16em]" style={{ color: "var(--muted)" }}>
                        Mel-Spectrogram · 128 bands
                      </div>
                      <div className="text-[10px] mono" style={{ color: "var(--dim)" }}>0 – 11 kHz · 5s window</div>
                    </div>
                    <div className="relative rounded-[5px] overflow-hidden" style={{ border: "1px solid var(--border)", height: 160 }}>
                      {result?.spectrogram_b64
                        ? <img src={`data:image/png;base64,${result.spectrogram_b64}`} alt="mel-spectrogram"
                            className="absolute inset-0 w-full h-full object-fill"/>
                        : <div className="mel absolute inset-0"/>}
                      {result && isAbn && (
                        <>
                          <div className="absolute" style={{ left: "38%", top: 0, bottom: 0, width: "12%", background: "rgba(239,68,68,.12)", border: "1px dashed rgba(239,68,68,.6)" }}/>
                          <div className="absolute text-[10px] mono px-1.5 py-0.5 rounded"
                            style={{ left: "39%", top: 8, background: "rgba(239,68,68,.85)", color: "#fff" }}>
                            ANOMALY DETECTED
                          </div>
                        </>
                      )}
                      <div className="absolute left-2 top-2 text-[9.5px] mono" style={{ color: "rgba(255,255,255,.7)" }}>11k</div>
                      <div className="absolute left-2 bottom-2 text-[9.5px] mono" style={{ color: "rgba(255,255,255,.7)" }}>0 Hz</div>
                      <div className="absolute right-2 bottom-2 text-[9.5px] mono" style={{ color: "rgba(255,255,255,.7)" }}>5.0s</div>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-[10px] mono" style={{ color: "var(--dim)" }}>-80 dB</span>
                      <div className="flex-1 h-1.5 rounded-full" style={{ background: "linear-gradient(90deg,#062046,#1a3a66,#3b82f6,#60a5fa,#fbbf24,#ef4444)" }}/>
                      <span className="text-[10px] mono" style={{ color: "var(--dim)" }}>0 dB</span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

        </div>
      </div>
    </>
  );
}
