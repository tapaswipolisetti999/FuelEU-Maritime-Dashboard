import React, { useState, useEffect } from 'react';
import type { Route } from '@/core/domain/types';
import { StatusBadge } from '../../../components/ui/StatusBadge';

const API_URL = import.meta.env.VITE_API_URL;

export const RoutesTab: React.FC = () => {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [filters, setFilters] = useState({ vesselType: '', fuelType: '', year: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRoutes = async () => {
      try {
        const response = await fetch(`${API_URL}/api/routes`);
        const data = await response.json();
        const transformedRoutes = data.map((route: any) => ({
          routeId: route.route_id,
          vesselType: route.vessel_type,
          fuelType: route.fuel_type,
          year: route.year,
          ghgIntensity: route.ghg_intensity,
          fuelConsumption: route.fuel_consumption,
          distance: route.distance,
          totalEmissions: route.total_emissions,
          isBaseline: route.is_baseline
        }));
        setRoutes(transformedRoutes);
      } catch (error) {
        console.error('Failed to fetch routes:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchRoutes();
  }, []);

  const filteredRoutes = routes.filter(route => 
    (!filters.vesselType || route.vesselType === filters.vesselType) &&
    (!filters.fuelType || route.fuelType === filters.fuelType) &&
    (!filters.year || route.year.toString() === filters.year)
  );

  const setBaseline = async (routeId: string) => {
    try {
      const response = await fetch(`${API_URL}/api/routes/${routeId}/baseline`, { method: 'POST' });
      if (response.ok) {
        // Refresh routes to get updated baseline status
        const routesResponse = await fetch(`${API_URL}/api/routes`);
        const data = await routesResponse.json();
        const transformedRoutes = data.map((route: any) => ({
          routeId: route.route_id,
          vesselType: route.vessel_type,
          fuelType: route.fuel_type,
          year: route.year,
          ghgIntensity: route.ghg_intensity,
          fuelConsumption: route.fuel_consumption,
          distance: route.distance,
          totalEmissions: route.total_emissions,
          isBaseline: route.is_baseline
        }));
        setRoutes(transformedRoutes);
      }
    } catch (error) {
      console.error('Failed to set baseline:', error);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-xl">
          <h2 className="text-2xl font-bold flex items-center">
            <span className="mr-3">🚢</span>
            Routes Management
          </h2>
          <p className="mt-2 opacity-90">Loading routes data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-xl">
        <h2 className="text-2xl font-bold flex items-center">
          <span className="mr-3">🚢</span>
          Routes Management
        </h2>
        <p className="mt-2 opacity-90">Track shipping routes with fuel consumption and GHG intensity</p>
      </div>
      
      <div className="bg-white p-8 rounded-2xl shadow-lg border-0 ring-1 ring-gray-200">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-gray-900">Filter Routes</h3>
            <p className="text-sm text-gray-500 mt-1">Refine your search criteria</p>
          </div>
          <div className="flex gap-2">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
              {filteredRoutes.length} routes
            </span>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700 flex items-center">
              <span className="mr-2">🚢</span> Vessel Type
            </label>
            <select value={filters.vesselType} onChange={e => setFilters(prev => ({ ...prev, vesselType: e.target.value }))} className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm font-medium focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-200 hover:border-gray-300">
              <option value="">All Vessel Types</option>
              <option value="Container">🚢 Container</option>
              <option value="BulkCarrier">⚓ Bulk Carrier</option>
              <option value="Tanker">🛢️ Tanker</option>
              <option value="RoRo">🚛 RoRo</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700 flex items-center">
              <span className="mr-2">⛽</span> Fuel Type
            </label>
            <select value={filters.fuelType} onChange={e => setFilters(prev => ({ ...prev, fuelType: e.target.value }))} className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm font-medium focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-200 hover:border-gray-300">
              <option value="">All Fuel Types</option>
              <option value="HFO">🛢️ HFO</option>
              <option value="LNG">💨 LNG</option>
              <option value="MGO">⛽ MGO</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700 flex items-center">
              <span className="mr-2">📅</span> Year
            </label>
            <select value={filters.year} onChange={e => setFilters(prev => ({ ...prev, year: e.target.value }))} className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm font-medium focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-200 hover:border-gray-300">
              <option value="">All Years</option>
              <option value="2024">📅 2024</option>
              <option value="2025">📅 2025</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl border-0 ring-1 ring-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-8 py-6 border-b border-gray-200">
          <h3 className="text-xl font-bold text-gray-900">Routes Overview</h3>
          <p className="text-sm text-gray-600 mt-1">Manage vessels, fuels, and GHG intensities</p>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">🏷️ Route ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">🚢 Vessel Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">⛽ Fuel Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">📅 Year</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">🌡️ GHG Intensity</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">⛽ Fuel Consumption</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">📏 Distance</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">💨 Total Emissions</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredRoutes.map((route, index) => (
                <tr key={`${route.routeId}-${index}`} className={`hover:bg-blue-50 transition-colors duration-200 ${route.isBaseline ? 'bg-blue-50' : ''}`}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{route.routeId}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{route.vesselType}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                      route.fuelType === 'LNG' ? 'bg-green-100 text-green-800' :
                      route.fuelType === 'MGO' ? 'bg-blue-100 text-blue-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {route.fuelType}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{route.year}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{route.ghgIntensity} gCO₂e/MJ</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{route.fuelConsumption} t</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{route.distance.toLocaleString()} km</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{route.totalEmissions} t</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {route.isBaseline ? (
                      <StatusBadge status="Baseline" size="sm" />
                    ) : (
                      <button onClick={() => setBaseline(route.routeId)} className="inline-flex px-3 py-1 text-xs font-medium rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:opacity-90 transition-all duration-200">
                        Set Baseline
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};