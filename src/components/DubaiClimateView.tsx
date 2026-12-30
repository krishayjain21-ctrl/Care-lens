import { useEffect, useState } from "react";
import { Droplets, Loader2, RefreshCw, Sun, Wind, Thermometer } from "lucide-react";
import type { DubaiWeatherResponse, DubaiZoneKey } from "@/src/types/careLens";
import {
  COMMUNITY_HEALTH_TOPICS,
  DUBAI_SEASONAL_EDUCATION,
  DUBAI_ZONE_OPTIONS,
} from "@/src/data/academyLessons";
import { fetchDubaiWeather } from "@/src/utils/api";
import { SafeImage } from "@/src/components/SafeImage";

const CLIMATE_IMG = "/src/assets/images/dubai_climate_landscape_1798552401095.jpg";

interface DubaiClimateViewProps {
  dubaiZone: DubaiZoneKey;
  onDubaiZoneChange: (zone: DubaiZoneKey) => void;
  onAskClimateQuestion: (prompt: string) => void;
}

export function DubaiClimateView({
  dubaiZone,
  onDubaiZoneChange,
  onAskClimateQuestion,
}: DubaiClimateViewProps) {
  const [weather, setWeather] = useState<DubaiWeatherResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const loadWeather = async (zone: DubaiZoneKey) => {
    setLoading(true);
    const data = await fetchDubaiWeather(zone);
    setWeather(data);
    setLoading(false);
  };

  useEffect(() => {
    void loadWeather(dubaiZone);
  }, [dubaiZone]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Hero Banner */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden">
        <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-medium text-[#0B6E73]">
              Feature 03 & Feature 07 · Dubai Environment & Community Health
            </p>
            <h1 className="text-2xl sm:text-3xl font-semibold text-[#0B1D33] tracking-tight text-balance">
              Dubai Health, Climate & Public Wellness
            </h1>
            <p className="text-sm sm:text-[15px] text-[#4B5D73] leading-relaxed">
              Practical environmental awareness across Dubai Creek, the Arabian Gulf coastline, desert interiors, and the Hatta mountains. Live conditions load from Open-Meteo when reachable—Care Lens never invents weather readings.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {DUBAI_ZONE_OPTIONS.map((z) => (
              <button
                key={z.key}
                onClick={() => onDubaiZoneChange(z.key)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  dubaiZone === z.key
                    ? "bg-[#0B1D33] text-white border-[#0B1D33]"
                    : "bg-white text-[#4B5D73] border-[#E2E8F0] hover:border-[#0E8A8F] hover:text-[#0B1D33]"
                }`}
              >
                {z.label}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 min-h-[240px] relative">
          <SafeImage
            src={CLIMATE_IMG}
            alt="Dubai coastline, creek, desert dunes, and Hatta mountain landscape"
            fallbackTitle="Dubai Climate Zones"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Verified Live Conditions Strip */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[#0B1D33]">
              Current Verified Observation · {weather?.zoneName || "Dubai"}
            </h2>
            {weather?.available && weather.observedAt && (
              <p className="text-xs text-[#64748B] tabular-nums">
                Source: {weather.sourceName} · Observed {weather.observedAt} (Asia/Dubai)
              </p>
            )}
          </div>
          <button
            onClick={() => loadWeather(dubaiZone)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-xs font-medium text-[#0B1D33] cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
            <span>Refresh Conditions</span>
          </button>
        </div>

        {loading ? (
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-8 flex items-center gap-3 text-sm text-[#4B5D73]">
            <Loader2 className="w-4 h-4 animate-spin text-[#0E8A8F]" aria-hidden="true" />
            <span>Requesting verified weather observation from Open-Meteo...</span>
          </div>
        ) : weather?.available ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-[#64748B]">
                <Thermometer className="w-4 h-4 text-[#0E8A8F]" aria-hidden="true" />
                <span>Temperature</span>
              </div>
              <p className="text-2xl font-semibold text-[#0B1D33] tabular-nums">
                {typeof weather.temperatureC === "number" ? `${weather.temperatureC.toFixed(1)}°C` : "N/A"}
              </p>
              {typeof weather.apparentTemperatureC === "number" && (
                <p className="text-xs text-[#64748B] tabular-nums">
                  Feels like {weather.apparentTemperatureC.toFixed(1)}°C
                </p>
              )}
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-[#64748B]">
                <Droplets className="w-4 h-4 text-[#0E8A8F]" aria-hidden="true" />
                <span>Relative Humidity</span>
              </div>
              <p className="text-2xl font-semibold text-[#0B1D33] tabular-nums">
                {typeof weather.humidityPercent === "number" ? `${weather.humidityPercent}%` : "N/A"}
              </p>
              <p className="text-xs text-[#64748B]">
                {(weather.humidityPercent ?? 0) >= 65
                  ? "Higher moisture slows sweat cooling"
                  : "Moderate to dry air"}
              </p>
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-[#64748B]">
                <Sun className="w-4 h-4 text-[#A67F35]" aria-hidden="true" />
                <span>UV Index</span>
              </div>
              <p className="text-2xl font-semibold text-[#0B1D33] tabular-nums">
                {typeof weather.uvIndex === "number" ? weather.uvIndex.toFixed(1) : "N/A"}
              </p>
              <p className="text-xs text-[#64748B]">
                {(weather.uvIndex ?? 0) >= 6 ? "High — seek shade & protection" : "Moderate / Low"}
              </p>
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-[#64748B]">
                <Wind className="w-4 h-4 text-[#0E8A8F]" aria-hidden="true" />
                <span>Wind Speed</span>
              </div>
              <p className="text-2xl font-semibold text-[#0B1D33] tabular-nums">
                {typeof weather.windSpeedKmh === "number"
                  ? `${weather.windSpeedKmh.toFixed(1)} km/h`
                  : "N/A"}
              </p>
              <p className="text-xs text-[#64748B]">Surface breeze</p>
            </div>
          </div>
        ) : (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 text-sm text-amber-950">
            <p className="font-semibold mb-1">Live weather unavailable right now</p>
            <p>{weather?.message}</p>
          </div>
        )}

        {weather?.geographyNote && (
          <p className="text-sm text-[#4B5D73] leading-relaxed">
            <strong>Area insight ({weather.zoneName}):</strong> {weather.geographyNote}
          </p>
        )}
      </section>

      {/* Seasonal & Cultural Education */}
      <section className="space-y-6">
        <div className="border-b border-[#E2E8F0] pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold text-[#0B1D33] tracking-tight">
              Seasonal Health & Respectful Context
            </h2>
            <p className="text-sm text-[#4B5D73]">
              Guidance stays respectful and never assumes a user’s nationality, religion, or diet.
            </p>
          </div>
          <button
            onClick={() =>
              onAskClimateQuestion(
                `With Dubai ${weather?.zoneName || "area"} conditions in mind${
                  weather?.available ? ` (currently ${weather.temperatureC}°C, ${weather.humidityPercent}% humidity)` : ""
                }, what practical hydration and sun-protection steps should I keep in mind for an outdoor walk today?`
              )
            }
            className="px-4 py-2 rounded-lg bg-[#0E8A8F] hover:bg-[#0B6E73] text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            Ask Assistant About Today
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {DUBAI_SEASONAL_EDUCATION.map((item) => (
            <article
              key={item.title}
              className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-3 flex flex-col"
            >
              <p className="text-xs font-medium text-[#A67F35]">{item.season}</p>
              <h3 className="text-base font-semibold text-[#0B1D33]">{item.title}</h3>
              <p className="text-sm text-[#4B5D73] leading-relaxed">{item.summary}</p>
              <ul className="space-y-1.5 text-sm text-[#334155] pt-2 border-t border-[#E2E8F0] flex-1">
                {item.guidance.map((g, i) => (
                  <li key={i} className="leading-relaxed">
                    · {g}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* Feature 7: Dubai Community Health Mode */}
      <section className="space-y-6">
        <div className="border-b border-[#E2E8F0] pb-4 space-y-1">
          <p className="text-xs font-medium text-[#0B6E73]">Feature 07 · Public-Health Education</p>
          <h2 className="text-xl sm:text-2xl font-semibold text-[#0B1D33] tracking-tight">
            Dubai Community Health Mode
          </h2>
          <p className="text-sm text-[#4B5D73]">
            General public-health education aligned with recognised authorities. Official real-time municipal health bulletins require direct government feed integration.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {COMMUNITY_HEALTH_TOPICS.map((topic) => (
            <article
              key={topic.id}
              className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-3"
            >
              <div className="space-y-1">
                <p className="text-xs text-[#64748B]">{topic.note}</p>
                <h3 className="text-base font-semibold text-[#0B1D33]">{topic.title}</h3>
              </div>
              <ul className="list-disc pl-5 text-sm text-[#334155] space-y-1.5">
                {topic.points.map((pt, i) => (
                  <li key={i}>{pt}</li>
                ))}
              </ul>
              <p className="text-xs text-[#64748B] pt-2 border-t border-[#E2E8F0]">
                Reference context: {topic.source}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
