import { useState, useCallback } from "react";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { ChevronDown, Thermometer, Droplets, Clock, AlertTriangle } from "lucide-react";

function getHeatColor(temp: number): string {
  if (temp < 90) return "rgba(72, 187, 120, 0.15)";
  if (temp < 95) return "rgba(236, 201, 75, 0.15)";
  if (temp < 100) return "rgba(237, 137, 54, 0.12)";
  if (temp < 105) return "rgba(221, 107, 32, 0.15)";
  if (temp < 110) return "rgba(229, 62, 62, 0.12)";
  return "rgba(197, 48, 48, 0.15)";
}

function getHeatBorder(temp: number): string {
  if (temp < 90) return "rgba(72, 187, 120, 0.4)";
  if (temp < 95) return "rgba(236, 201, 75, 0.4)";
  if (temp < 100) return "rgba(237, 137, 54, 0.4)";
  if (temp < 105) return "rgba(221, 107, 32, 0.4)";
  if (temp < 110) return "rgba(229, 62, 62, 0.35)";
  return "rgba(197, 48, 48, 0.35)";
}

function getHeatTextColor(temp: number): string {
  if (temp < 90) return "#276749";
  if (temp < 95) return "#975a16";
  if (temp < 100) return "#c05621";
  if (temp < 105) return "#9c4221";
  if (temp < 110) return "#c53030";
  return "#9b2c2c";
}

function getRestGuidance(temp: number, ppeAdjust: boolean): string {
  let tier = 0;
  if (temp >= 90 && temp <= 94) tier = 1;
  else if (temp >= 95 && temp <= 99) tier = 2;
  else if (temp >= 100 && temp <= 104) tier = 3;
  else if (temp >= 105 && temp <= 109) tier = 4;
  else if (temp >= 110) tier = 5;

  if (ppeAdjust && tier < 5) tier++;

  const guidance = [
    "Standard work schedule",
    "10 min rest per hour",
    "20 min rest per hour",
    "30 min rest per hour",
    "45 min rest per 30 min work",
    "H&S consultation required"
  ];
  return guidance[tier];
}

function getFluidGuidance(temp: number): string {
  if (temp < 90) return "Standard hydration";
  if (temp <= 94) return "12–24 oz/hr";
  if (temp <= 99) return "24–36 oz/hr";
  if (temp <= 109) return "36–48 oz/hr";
  return "36–48 oz/hr minimum";
}

export default function HeatVisualizer() {
  const [temperature, setTemperature] = useState(95);
  const [ppeAdjust, setPpeAdjust] = useState(false);
  const [showImpact, setShowImpact] = useState(false);
  const [crewSize, setCrewSize] = useState(50);

  const handleTempChange = useCallback((value: number[]) => {
    setTemperature(value[0]);
  }, []);

  const bgColor = getHeatColor(temperature);
  const borderColor = getHeatBorder(temperature);
  const textColor = getHeatTextColor(temperature);

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        className="rounded-[20px] p-6 md:p-8 transition-all duration-300"
        style={{
          backgroundColor: bgColor,
          border: `1px solid ${borderColor}`,
          boxShadow: `0 4px 24px ${bgColor}`
        }}
      >
        <div className="flex items-center gap-3 mb-6">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center transition-colors duration-300"
            style={{ backgroundColor: borderColor }}
          >
            <Thermometer className="w-6 h-6" style={{ color: textColor }} />
          </div>
          <div
            className="text-4xl md:text-5xl font-bold transition-colors duration-300"
            style={{ color: textColor }}
          >
            {temperature}°F
          </div>
        </div>

        <div className="mb-8">
          <Slider
            value={[temperature]}
            onValueChange={handleTempChange}
            min={85}
            max={115}
            step={1}
            className="w-full"
            data-testid="slider-temperature"
          />
          <div className="flex justify-between text-xs text-slate-500 mt-1">
            <span>85°F</span>
            <span>115°F</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-4 border border-white/40">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-slate-600" />
              <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Rest Guidance</span>
            </div>
            <p className="text-sm font-semibold text-slate-800" data-testid="text-rest-guidance">
              {getRestGuidance(temperature, ppeAdjust)}
            </p>
          </div>

          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-4 border border-white/40">
            <div className="flex items-center gap-2 mb-2">
              <Droplets className="w-4 h-4 text-slate-600" />
              <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Fluid Intake</span>
            </div>
            <p className="text-sm font-semibold text-slate-800" data-testid="text-fluid-guidance">
              {getFluidGuidance(temperature)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 mb-4 bg-white/40 backdrop-blur-sm rounded-2xl p-4 border border-white/30">
          <Switch
            checked={ppeAdjust}
            onCheckedChange={setPpeAdjust}
            data-testid="switch-ppe"
          />
          <Label className="text-sm text-slate-700 cursor-pointer">
            PPE / Confined Space Adjustment
          </Label>
        </div>

        <p className="text-xs text-slate-500 mb-4 leading-relaxed">
          Adjustments may be required based on PPE level, confined space, or direct heat source exposure.
        </p>

        <button
          onClick={() => setShowImpact(!showImpact)}
          className="flex items-center gap-2 text-sm text-slate-600 mb-3 transition-colors"
          data-testid="button-impact-toggle"
        >
          <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${showImpact ? "rotate-180" : ""}`} />
          View operational impact note
        </button>

        {showImpact && (
          <div className="bg-white/50 backdrop-blur-sm rounded-2xl p-4 border border-white/30 mb-4">
            <div className="mb-3">
              <label className="text-xs text-slate-600 font-medium">Crew Size: {crewSize}</label>
              <Slider
                value={[crewSize]}
                onValueChange={(v) => setCrewSize(v[0])}
                min={5}
                max={300}
                step={5}
                className="mt-2"
                data-testid="slider-crew-size"
              />
              <div className="flex justify-between text-xs text-slate-400 mt-1">
                <span>5</span>
                <span>300</span>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Higher temperatures can increase cumulative off-tools time across large crews.
              Cooling positioned near active work areas may reduce extended downtime.
            </p>
          </div>
        )}

        <div className="flex items-start gap-2 bg-white/30 rounded-xl p-3 border border-white/20">
          <AlertTriangle className="w-4 h-4 text-slate-500 mt-0.5 shrink-0" />
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Reference tool for planning context. Final work/rest decisions remain under site H&S authority.
          </p>
        </div>
      </div>
    </div>
  );
}
