import React, { useState, useEffect } from "react";
import type { Route } from "@/core/domain/types";
import { StatusBadge } from '../../../components/ui/StatusBadge';

const API_URL = import.meta.env.VITE_API_URL;
const TARGET_INTENSITY = 89.3368;

interface ComparisonItem {
  route: Route;
  percentDiff: number;
  compliant: boolean;
}

interface ComparisonData {
  baseline: Route;
  comparisons: ComparisonItem[];
  target: number;
}

export const CompareTab: React.FC = () => {
  const [comparison, setComparison] = useState<ComparisonData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchComparison = async () => {
      try {
        const response = await fetch(`${API_URL}/api/routes/comparison`);
        if (!response.ok) throw new Error("Failed to fetch comparison data");

        const data = await response.json();
        if (!data?.baseline || !data?.comparisons) throw new Error("Invalid data");

        const transformedComparison: ComparisonData = {
          baseline: {
            routeId: data.baseline.route_id,
            vesselType: data.baseline.vessel_type,
            fuelType: data.baseline.fuel_type,
            year: data.baseline.year,
            ghgIntensity: Number(data.baseline.ghg_intensity),
            fuelConsumption: data.baseline.fuel_consumption,
            distance: data.baseline.distance,
            totalEmissions: data.baseline.total_emissions,
            isBaseline: data.baseline.is_baseline,
          },
          comparisons: data.comparisons.map((comp: any) => ({
            route: {
              routeId: comp.route.route_id,
              vesselType: comp.route.vessel_type,
              fuelType: comp.route.fuel_type,
              year: comp.route.year,
              ghgIntensity: Number(comp.route.ghg_intensity),
              fuelConsumption: comp.route.fuel_consumption,
              distance: comp.route.distance,
              totalEmissions: comp.route.total_emissions,
              isBaseline: comp.route.is_baseline,
            },
            percentDiff: Number(comp.percentDiff),
            compliant: Boolean(comp.compliant),
          })),
          target: TARGET_INTENSITY,
        };

        setComparison(transformedComparison);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchComparison();
  }, []);

  if (loading)
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">Compare Routes</h2>
        <p>Loading comparison data...</p>
      </div>
    );

  if (!comparison)
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">Compare Routes</h2>
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-yellow-800">
            No baseline route set. Please go to the Routes tab and set a baseline first.
          </p>
        </div>
      </div>
    );

  // Filter out baseline from comparisons to avoid duplication
  const nonBaselineComparisons = comparison.comparisons.filter(
    comp => !comp.route.isBaseline
  );

  // Prepare chart data (baseline + non-baseline routes + target)
  const chartData = [
    {
      label: `${comparison.baseline.routeId} (Baseline)`,
      value: comparison.baseline.ghgIntensity,
      type: "baseline",
    },
    ...nonBaselineComparisons.map((comp) => ({
      label: comp.route.routeId,
      value: comp.route.ghgIntensity,
      compliant: comp.compliant,
      type: "comparison",
    })),
    { label: "Target", value: TARGET_INTENSITY, type: "target" },
  ];

  // Chart scaling - start from zero for proper bar alignment
  const values = chartData.map((r) => r.value);
  const maxVal = Math.max(...values);
  const minVal = Math.min(...values);
  const chartMin = Math.floor(minVal - 1); // Start slightly below minimum
  const chartMax = Math.ceil(maxVal + 1);   // End slightly above maximum
  const chartRange = chartMax - chartMin;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-indigo-500 to-indigo-600 text-white p-6 rounded-xl">
        <h2 className="text-2xl font-bold flex items-center">
          <span className="mr-3">📊</span>
          Route Comparison
        </h2>
        <p className="mt-2 opacity-90">Compare routes against baseline and compliance targets</p>
      </div>

      {/* BASELINE INFO SECTION */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-blue-900 mb-2">Baseline Route</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="font-medium text-blue-800">Route:</span>
            <span className="ml-2 text-blue-700">{comparison.baseline.routeId}</span>
          </div>
          <div>
            <span className="font-medium text-blue-800">Vessel:</span>
            <span className="ml-2 text-blue-700">{comparison.baseline.vesselType}</span>
          </div>
          <div>
            <span className="font-medium text-blue-800">Fuel:</span>
            <span className="ml-2 text-blue-700">{comparison.baseline.fuelType}</span>
          </div>
          <div>
            <span className="font-medium text-blue-800">GHG Intensity:</span>
            <span className="ml-2 text-blue-700">{comparison.baseline.ghgIntensity.toFixed(3)} gCO₂e/MJ</span>
          </div>
        </div>
      </div>

      {/* COMPARISON TABLE */}
      <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 bg-gray-50 border-b">
          <h3 className="text-lg font-semibold text-gray-900">
            Route Comparison vs Target ({TARGET_INTENSITY.toFixed(3)} gCO₂e/MJ)
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                  Route ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                  GHG Intensity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                  % vs Baseline
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                  Compliance Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {nonBaselineComparisons.map((comp, index) => (
                <tr key={comp.route.routeId} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {comp.route.routeId}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {comp.route.ghgIntensity.toFixed(3)} gCO₂e/MJ
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`font-medium ${
                      comp.percentDiff > 0 ? 'text-red-600' : 'text-green-600'
                    }`}>
                      {comp.percentDiff > 0 ? '+' : ''}{comp.percentDiff.toFixed(2)}%
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <StatusBadge status={comp.compliant ? 'Compliant' : 'Non-Compliant'} size="sm" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* CHART */}
      <div className="bg-white border rounded-xl shadow-sm">
        <div className="px-6 py-4 bg-gray-50 border-b">
          <h3 className="text-lg font-semibold text-gray-900">GHG Intensity Comparison Chart</h3>
        </div>
        <div className="p-6">
          <div className="flex bg-gray-50 p-6 rounded-xl">
            {/* Y-AXIS */}
            <div className="flex flex-col justify-between h-80 mr-4 text-xs text-gray-600">
              {Array.from({ length: 6 }, (_, i) => {
                const value = chartMax - (i * chartRange / 5);
                return (
                  <div key={i} className="flex items-center">
                    <span className="w-10 text-right">{value.toFixed(1)}</span>
                    <div className="w-2 h-px bg-gray-400 ml-1"></div>
                  </div>
                );
              })}
            </div>
            
            {/* CHART AREA */}
            <div className="flex-1 relative">
              {/* Grid lines */}
              <div className="absolute inset-0 h-80">
                {Array.from({ length: 6 }, (_, i) => (
                  <div 
                    key={i} 
                    className="absolute w-full border-t border-gray-300 border-dashed"
                    style={{ top: `${(i * 100) / 5}%` }}
                  ></div>
                ))}
              </div>
              
              {/* Chart with X-axis baseline */}
              <div className="relative">
                {/* Chart bars */}
                <div className="flex justify-center gap-8 h-80 items-end">
                  {chartData.map((item, i) => {
                    const normalizedHeight = chartRange > 0 
                      ? ((item.value - chartMin) / chartRange) * 300
                      : 150;
                    
                    const color =
                      item.type === "baseline"
                        ? "bg-blue-500"
                        : item.type === "target"
                        ? "bg-orange-500"
                        : item.compliant
                        ? "bg-green-500"
                        : "bg-red-500";

                    return (
                      <div key={i} className="flex flex-col items-center">
                        <div
                          className={`${color} w-16 transition-all duration-300 hover:opacity-80`}
                          style={{ height: `${normalizedHeight}px` }}
                        ></div>
                      </div>
                    );
                  })}
                </div>
                
                {/* X-axis baseline */}
                <div className="w-full h-px bg-gray-400 mt-0"></div>
                
                {/* Labels below X-axis */}
                <div className="flex justify-center gap-8 mt-4">
                  {chartData.map((item, i) => (
                    <div key={i} className="flex flex-col items-center w-16">
                      <div className="text-xs font-semibold text-gray-800 text-center leading-tight mb-1">
                        {item.label}
                      </div>
                      <div className="text-xs text-gray-600">
                        {item.value.toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* LEGEND */}
          <div className="flex justify-center mt-6 gap-6 text-sm">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 bg-blue-500 rounded"></span>
              <span className="text-gray-700">Baseline</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 bg-orange-500 rounded"></span>
              <span className="text-gray-700">Target</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 bg-green-500 rounded"></span>
              <span className="text-gray-700">Compliant</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 bg-red-500 rounded"></span>
              <span className="text-gray-700">Non-Compliant</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default CompareTab;