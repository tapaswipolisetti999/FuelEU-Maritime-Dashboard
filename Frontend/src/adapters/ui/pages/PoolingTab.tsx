import React, { useState, useEffect } from 'react';

const API_URL = import.meta.env.VITE_API_URL;

interface PoolMember {
  ship_id: string;
  cb_before: number;
  cb_after: number;
}

interface PoolResult {
  success: boolean;
  total_cb: number;
  members: PoolMember[];
}

export const PoolingTab: React.FC = () => {
  const [selectedYear, setSelectedYear] = useState(2025);
  const [selectedShips, setSelectedShips] = useState<string[]>([]);
  const [poolResult, setPoolResult] = useState<PoolResult | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [availableRoutes, setAvailableRoutes] = useState<{ships: string[], years: number[], combinations: {ship: string, year: number, cb: number}[]}>({ships: [], years: [], combinations: []});
  const [savedPools, setSavedPools] = useState<any[]>([]);

  const availableShips = ['R001', 'R002', 'R003', 'R004', 'R005'];

  const fetchAvailableRoutes = async () => {
    try {
      const response = await fetch(`${API_URL}/api/routes/available`);
      if (!response.ok) throw new Error('Failed to fetch available routes');
      const data = await response.json();
      
      // Get CB for each combination
      const combinationsWithCB = [];
      for (const combo of data.combinations) {
        try {
          const cbResponse = await fetch(`${API_URL}/api/compliance/cb?shipId=${combo.ship}&year=${combo.year}`);
          if (cbResponse.ok) {
            const cbData = await cbResponse.json();
            combinationsWithCB.push({
              ship: combo.ship,
              year: combo.year,
              cb: cbData.cb_before || 0
            });
          }
        } catch (err) {
          combinationsWithCB.push({
            ship: combo.ship,
            year: combo.year,
            cb: 0
          });
        }
      }
      
      setAvailableRoutes({
        ships: data.ships,
        years: data.years,
        combinations: combinationsWithCB
      });
    } catch (err) {
      console.error('Failed to fetch available routes:', err);
    }
  };

  const fetchSavedPools = async () => {
    try {
      const response = await fetch(`${API_URL}/api/pooling/saved`);
      if (response.ok) {
        const data = await response.json();
        setSavedPools(data);
      }
    } catch (err) {
      console.error('Failed to fetch saved pools:', err);
    }
  };

  useEffect(() => {
    fetchAvailableRoutes();
    fetchSavedPools();
  }, []);

  const createPool = async () => {
    if (selectedShips.length < 2) {
      setError('Select at least 2 ships');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/pooling`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          year: selectedYear,
          members: selectedShips
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error);
      }
      
      const data = await response.json();
      setPoolResult(data);
      setError('');
      fetchSavedPools(); // Refresh saved pools
    } catch (err: any) {
      setError(err.message);
      setPoolResult(null);
    } finally {
      setLoading(false);
    }
  };

  const isValidPool = poolResult && poolResult.total_cb >= 0;

  if (loading || availableRoutes.combinations.length === 0) {
    return (
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white p-6 rounded-xl">
          <h2 className="text-2xl font-bold flex items-center">
            <span className="mr-3">🔄</span>
            Pooling (Article 21)
          </h2>
          <p className="mt-2 opacity-90">Loading pooling data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white p-6 rounded-xl">
        <h2 className="text-2xl font-bold flex items-center">
          <span className="mr-3">🔄</span>
          Pooling (Article 21)
        </h2>
        <p className="mt-2 opacity-90">Share compliance credits within operator pools</p>
      </div>

      {/* Error Messages */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          <span className="text-red-500 mr-2">⚠️</span>
          {error}
        </div>
      )}

      {/* Pool Creation */}
      <div className="bg-white p-6 rounded-lg border">
        <h3 className="text-lg font-semibold mb-4">Create Pool</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
            <select
              value={selectedYear}
              onChange={e => setSelectedYear(Number(e.target.value))}
              className="w-full border border-gray-300 rounded-md px-3 py-2"
            >
              <option value={2024}>2024</option>
              <option value={2025}>2025</option>
            </select>
          </div>
        </div>
        
        {/* Available Routes Visualization */}
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Available Routes for {selectedYear}:</h4>
          <div className="bg-gray-50 p-3 rounded-md">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-2">
              {availableShips.map(ship => {
                const routeData = availableRoutes.combinations.find(c => c.ship === ship && c.year === selectedYear);
                const isAvailable = !!routeData;
                const cb = routeData?.cb || 0;
                
                if (!isAvailable) return null;
                
                return (
                  <div key={ship} className={`p-2 rounded border text-center text-sm ${
                    cb > 0 
                      ? 'bg-green-100 border-green-300 text-green-800'
                      : cb < 0
                      ? 'bg-red-100 border-red-300 text-red-800'
                      : 'bg-gray-100 border-gray-300 text-gray-800'
                  }`}>
                    <div className="font-medium">{ship}</div>
                    <div className="text-xs">
                      {cb > 0 ? '+' : ''}{cb.toFixed(1)} tCO₂e
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-2 text-xs text-gray-600">
              <span className="inline-block w-3 h-3 bg-green-100 border border-green-300 mr-1"></span>Surplus
              <span className="inline-block w-3 h-3 bg-red-100 border border-red-300 mr-1 ml-3"></span>Deficit

            </div>
          </div>
        </div>
        
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Select Ships:</label>
          <div className="flex flex-wrap gap-2">
            {availableShips.map(ship => {
              const routeData = availableRoutes.combinations.find(c => c.ship === ship && c.year === selectedYear);
              const isAvailable = !!routeData;
              
              return (
                <label key={ship} className={`flex items-center ${
                  !isAvailable ? 'opacity-50 cursor-not-allowed' : ''
                }`}>
                  <input
                    type="checkbox"
                    checked={selectedShips.includes(ship)}
                    disabled={!isAvailable}
                    onChange={e => {
                      if (e.target.checked) {
                        setSelectedShips([...selectedShips, ship]);
                      } else {
                        setSelectedShips(selectedShips.filter(s => s !== ship));
                      }
                    }}
                    className="mr-2"
                  />
                  {ship} {routeData && `(${routeData.cb > 0 ? '+' : ''}${routeData.cb.toFixed(1)})`}
                </label>
              );
            })}
          </div>
        </div>
        
        <button
          onClick={createPool}
          disabled={selectedShips.length < 2 || loading}
          className={`px-4 py-2 rounded-md text-white ${
            selectedShips.length < 2 || loading
              ? 'bg-gray-400 cursor-not-allowed'
              : isValidPool
              ? 'bg-green-600 hover:bg-green-700'
              : 'bg-blue-600 hover:bg-blue-700'
          }`}
        >
          {loading ? 'Creating...' : 'Create Pool'}
        </button>
      </div>

      {/* Pool Results */}
      {poolResult && (
        <div className={`p-6 rounded-lg border-2 ${
          isValidPool ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
        }`}>
          <h3 className="text-lg font-semibold mb-4">Pool Results</h3>
          
          {/* Pool Sum Indicator */}
          <div className="mb-6">
            <p className="text-sm text-gray-600">Total Pool CB</p>
            <p className={`text-2xl font-bold ${
              poolResult.total_cb >= 0 ? 'text-green-700' : 'text-red-700'
            }`}>
              {poolResult.total_cb.toFixed(2)} tCO₂e
            </p>
            <p className={`text-sm font-medium ${
              poolResult.total_cb >= 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              {poolResult.total_cb >= 0 ? '✅ Valid Pool' : '❌ Invalid Pool (Total CB < 0)'}
            </p>
          </div>

          {/* Members Table */}
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Ship</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">CB Before</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">CB After</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Change</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {poolResult.members.map(member => {
                  const change = member.cb_after - member.cb_before;
                  return (
                    <tr key={member.ship_id}>
                      <td className="px-4 py-2 text-sm font-medium text-gray-900">{member.ship_id}</td>
                      <td className="px-4 py-2 text-sm font-medium">
                        <span className={
                          member.cb_before > 0 ? 'text-green-700' : 
                          member.cb_before < 0 ? 'text-red-700' : 
                          'text-gray-700'
                        }>
                          {member.cb_before.toFixed(2)} tCO₂e
                        </span>
                      </td>
                      <td className="px-4 py-2 text-sm font-medium">
                        <span className={
                          member.cb_after > 0 ? 'text-green-700' : 
                          member.cb_after < 0 ? 'text-red-700' : 
                          'text-gray-700'
                        }>
                          {member.cb_after.toFixed(2)} tCO₂e
                        </span>
                      </td>
                      <td className="px-4 py-2 text-sm font-medium">
                        <span className={
                          change > 0 ? 'text-green-700' : 
                          change < 0 ? 'text-red-700' : 
                          'text-gray-700'
                        }>
                          {change > 0 ? '+' : ''}{change.toFixed(2)} tCO₂e
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Saved Pools */}
      {savedPools.length > 0 && (
        <div className="bg-white p-6 rounded-lg border">
          <h3 className="text-lg font-semibold mb-4">Saved Pools</h3>
          <div className="space-y-4">
            {Object.entries(
              savedPools.reduce((acc: any, pool: any) => {
                const key = `${pool.pool_id}_${pool.year}`;
                if (!acc[key]) {
                  acc[key] = {
                    pool_id: pool.pool_id,
                    year: pool.year,
                    created_at: pool.created_at,
                    members: []
                  };
                }
                acc[key].members.push({
                  ship_id: pool.ship_id,
                  cb_before: pool.cb_before,
                  cb_after: pool.cb_after
                });
                return acc;
              }, {})
            ).map(([key, pool]: [string, any]) => {
              const totalCB = pool.members.reduce((sum: number, m: any) => sum + Number(m.cb_after), 0);
              return (
                <div key={key} className={`p-4 rounded border ${
                  totalCB >= 0 ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
                }`}>
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="font-medium">Pool #{pool.pool_id} ({pool.year})</h4>
                    <span className={`text-sm font-medium ${
                      totalCB >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      Total: {totalCB.toFixed(2)} tCO₂e
                    </span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                    {pool.members.map((member: any) => (
                      <div key={member.ship_id} className="flex justify-between">
                        <span>{member.ship_id}:</span>
                        <span className={Number(member.cb_after) >= 0 ? 'text-green-600' : 'text-red-600'}>
                          {Number(member.cb_after).toFixed(1)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};