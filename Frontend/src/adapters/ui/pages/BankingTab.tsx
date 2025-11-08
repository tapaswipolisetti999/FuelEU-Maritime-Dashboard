import React, { useState, useEffect } from 'react';
import { KpiCard } from '../../../components/ui/KpiCard';

const API_URL = import.meta.env.VITE_API_URL;

interface ComplianceBalance {
  ship_id: string;
  year: number;
  target_intensity: number;
  actual_intensity: number;
  cb_before: number;
  cb_tonnes: number;
  status: 'Surplus' | 'Deficit' | 'Neutral';
}

interface BankEntry {
  id: number;
  ship_id: string;
  year: number;
  type: 'Bank' | 'Apply';
  amount: number;
  date: string;
}

export const BankingTab: React.FC = () => {
  const [cb, setCb] = useState<ComplianceBalance | null>(null);
  const [transactions, setTransactions] = useState<BankEntry[]>([]);
  const [selectedYear, setSelectedYear] = useState('2024');
  const [selectedShip, setSelectedShip] = useState('R001');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [totalBanked, setTotalBanked] = useState(0);
  const [applied, setApplied] = useState(0);
  const [cbAfter, setCbAfter] = useState(0);
  const [availableRoutes, setAvailableRoutes] = useState<{ships: string[], years: number[], combinations: {ship: string, year: number}[]}>({ships: [], years: [], combinations: []});

  const ships = availableRoutes.ships;
  const years = availableRoutes.years.map(y => y.toString());
  const validYearsForShip = availableRoutes.combinations.filter(c => c.ship === selectedShip).map(c => c.year.toString());

  const fetchAvailableRoutes = async () => {
    try {
      const response = await fetch(`${API_URL}/api/routes/available`);
      if (!response.ok) throw new Error('Failed to fetch available routes');
      const data = await response.json();
      setAvailableRoutes(data);
    } catch (err) {
      console.error('Failed to fetch available routes:', err);
    }
  };

  const fetchCB = async () => {
    try {
      const response = await fetch(`${API_URL}/api/compliance/cb?shipId=${selectedShip}&year=${selectedYear}`);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch CB');
      }
      const data = await response.json();
      setCb(data);
      setError('');
      
      // Fetch adjusted CB for CB After
      const adjustedResponse = await fetch(`${API_URL}/api/compliance/adjusted-cb?shipId=${selectedShip}&year=${selectedYear}`);
      if (adjustedResponse.ok) {
        const adjustedData = await adjustedResponse.json();
        setCbAfter(Number(adjustedData.adjusted_cb) || Number(data.cb_before));
        setApplied(Math.abs(Number(adjustedData.applied_credits)) || 0);
      } else {
        setCbAfter(Number(data.cb_before) || 0);
        setApplied(0);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch compliance balance');
      setCb(null);
    }
  };

  const fetchTransactions = async () => {
    try {
      const response = await fetch(`${API_URL}/api/banking/records?shipId=${selectedShip}&year=${selectedYear}`);
      if (!response.ok) throw new Error('Failed to fetch transactions');
      const data = await response.json();
      setTransactions(data);
    } catch (err) {
      console.error('Failed to fetch transactions:', err);
    }
  };

  const fetchSummary = async () => {
    try {
      const response = await fetch(`${API_URL}/api/banking/summary?shipId=${selectedShip}&year=${selectedYear}`);
      if (!response.ok) throw new Error('Failed to fetch summary');
      const data = await response.json();
      setTotalBanked(Number(data.total_banked) || 0);
    } catch (err) {
      console.error('Failed to fetch summary:', err);
    }
  };

  useEffect(() => {
    fetchAvailableRoutes();
  }, []);

  useEffect(() => {
    if (availableRoutes.ships.length > 0) {
      // Auto-select valid year for selected ship
      const validYears = availableRoutes.combinations
        .filter(c => c.ship === selectedShip)
        .map(c => c.year.toString());
      
      if (validYears.length > 0 && !validYears.includes(selectedYear)) {
        setSelectedYear(validYears[0]);
        return;
      }
      
      const loadData = async () => {
        setLoading(true);
        await Promise.all([fetchCB(), fetchTransactions(), fetchSummary()]);
        setLoading(false);
      };
      loadData();
    }
  }, [selectedYear, selectedShip, availableRoutes]);

  const bankSurplus = async () => {
    if (!cb || cb.cb_before <= 0) {
      setError('Cannot bank deficit CB');
      return;
    }

    const amountNum = Number(amount);
    
    if (amountNum > cb.cb_before) {
      setError(`Cannot bank more than available CB. Available: ${cb.cb_before.toFixed(2)} tCO₂e`);
      return;
    }
    if (!amountNum || amountNum <= 0) {
      setError('Please enter a valid positive amount');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/banking/bank`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          shipId: selectedShip,
          year: parseInt(selectedYear), 
          amount: amountNum 
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Banking failed');
      }
      
      const result = await response.json();
      setSuccess(result.message);
      setAmount('');
      setError('');
      
      await Promise.all([fetchCB(), fetchTransactions(), fetchSummary()]);
    } catch (err: any) {
      setError(err.message || 'Banking operation failed');
    }
  };

  const applyBanked = async () => {
    if (!cb || cb.cb_before >= 0) {
      setError('Cannot apply credits to surplus CB');
      return;
    }

    const amountNum = Number(amount);
    if (!amountNum || amountNum <= 0) {
      setError('Please enter a valid positive amount');
      return;
    }

    if (amountNum > totalBanked) {
      setError('Insufficient banked credits');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/banking/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          shipId: selectedShip,
          year: parseInt(selectedYear), 
          amount: amountNum 
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Apply failed');
      }
      
      const result = await response.json();
      setSuccess(`Applied ${result.applied} tCO₂e credits`);
      setAmount('');
      setError('');
      
      await Promise.all([fetchCB(), fetchTransactions(), fetchSummary()]);
    } catch (err: any) {
      setError(err.message || 'Apply operation failed');
    }
  };

  if (loading || availableRoutes.ships.length === 0) {
    return (
      <div className="space-y-6 bg-gray-50 p-6 rounded-lg">
        <h2 className="text-2xl font-bold text-gray-900">Banking (Article 20)</h2>
        <p className="text-gray-600">Loading banking data...</p>
      </div>
    );
  }

  const cbBefore = Number(cb?.cb_before) || 0;
  const isSurplus = cbBefore > 0;
  const isDeficit = cbBefore < 0;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6 rounded-xl">
        <h2 className="text-2xl font-bold flex items-center">
          <span className="mr-3">💰</span>
          Banking (Article 20)
        </h2>
        <p className="mt-2 opacity-90">Bank surplus CB and apply stored credits to cover deficits</p>
      </div>
      
      {/* Ship and Year Selection */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Ship ID</label>
            <select 
              value={selectedShip} 
              onChange={e => setSelectedShip(e.target.value)} 
              className="w-full border border-gray-300 rounded-md px-3 py-2"
            >
              {ships.map(ship => (
                <option key={ship} value={ship}>{ship}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
            <select 
              value={selectedYear} 
              onChange={e => setSelectedYear(e.target.value)} 
              className="w-full border border-gray-300 rounded-md px-3 py-2"
            >
              {validYearsForShip.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
            {validYearsForShip.length === 0 && (
              <p className="text-sm text-red-600 mt-1">No data available for {selectedShip}</p>
            )}
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          <div className="flex items-center">
            <span className="text-red-500 mr-2">⚠️</span>
            <span>{error}</span>
          </div>
          {error.includes('not found') && (
            <p className="text-sm mt-2">Please select a valid ship and year combination from the dropdowns above.</p>
          )}
        </div>
      )}

      {/* Show message when no CB data is available */}
      {!cb && !error && !loading && availableRoutes.ships.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded-lg">
          <div className="flex items-center">
            <span className="text-blue-500 mr-2">ℹ️</span>
            <span>Please select a ship and year to view banking options.</span>
          </div>
        </div>
      )}

      {/* Show content only when CB data is loaded */}
      {cb && !error && (
        <div className={`p-6 rounded-lg border-2 ${
          cbAfter > 0 ? 'bg-green-50 border-green-200' : 
          cbAfter < 0 ? 'bg-red-50 border-red-200' : 
          'bg-gray-50 border-gray-200'
        }`}>
          <h3 className="text-lg font-semibold mb-4">Current Compliance Balance</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-gray-600">CB After Applied</p>
              <p className={`text-2xl font-bold ${
                cbAfter > 0 ? 'text-green-700' : 
                cbAfter < 0 ? 'text-red-700' : 
                'text-gray-700'
              }`}>
                {cbAfter.toFixed(2)} tCO₂e
              </p>
              <p className={`text-sm font-medium ${
                cbAfter > 0 ? 'text-green-600' : 
                cbAfter < 0 ? 'text-red-600' : 
                'text-gray-600'
              }`}>
                {cbAfter > 0 ? 'Surplus' : cbAfter < 0 ? 'Deficit' : 'Neutral'}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Target Intensity</p>
              <p className="text-lg font-semibold text-gray-700">
                {(Number(cb.target_intensity) || 0).toFixed(4)} gCO₂e/MJ
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Actual Intensity</p>
              <p className="text-lg font-semibold text-gray-700">
                {(Number(cb.actual_intensity) || 0).toFixed(4)} gCO₂e/MJ
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Difference</p>
              <p className={`text-lg font-semibold ${
                isSurplus ? 'text-green-700' : 'text-red-700'
              }`}>
                {((Number(cb.target_intensity) || 0) - (Number(cb.actual_intensity) || 0)).toFixed(4)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* KPI Summary Cards - only show when CB is loaded */}
      {cb && !error && (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <KpiCard 
          title="CB Before" 
          value={cbBefore.toFixed(2)} 
          icon="📊" 
          color="blue" 
          subtitle="tCO₂e" 
        />
        <KpiCard 
          title="Applied" 
          value={applied.toFixed(2)} 
          icon="✅" 
          color="green" 
          subtitle="tCO₂e" 
        />
        <KpiCard 
          title="CB After" 
          value={cbAfter.toFixed(2)} 
          icon="📈" 
          color="purple" 
          subtitle="tCO₂e" 
        />
        <KpiCard 
          title="Total Banked" 
          value={totalBanked.toFixed(2)} 
          icon="💰" 
          color="orange" 
          subtitle="tCO₂e" 
        />
      </div>
      )}

      {/* Banking Actions - only show when CB is loaded */}
      {cb && !error && (
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Banking Actions</h3>
        
        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4">
            {success}
          </div>
        )}
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount (tCO₂e)</label>
            <input 
              type="number" 
              value={amount} 
              onChange={e => {
                setAmount(e.target.value);
                setError('');
                setSuccess('');
              }}
              className="w-full border border-gray-300 rounded-md px-3 py-2" 
              placeholder="Enter amount"
              step="0.01"
            />
          </div>
          <button 
            onClick={bankSurplus} 
            disabled={!isSurplus || !amount} 
            className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            💰 Bank Surplus
          </button>
          <button 
            onClick={applyBanked} 
            disabled={!isDeficit || !amount || totalBanked <= 0}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            📉 Apply Bank
          </button>
        </div>
        
        <div className="mt-4 text-sm text-gray-600">
          {isSurplus && (
            <p className="text-green-600">✅ Banking enabled: You have surplus CB to bank</p>
          )}
          {isDeficit && totalBanked > 0 && (
            <p className="text-blue-600">📉 Apply enabled: You have {totalBanked.toFixed(2)} tCO₂e available</p>
          )}
          {isDeficit && totalBanked <= 0 && (
            <p className="text-red-600">❌ No banked credits available</p>
          )}
        </div>
      </div>
      )}

      {/* Transaction History - only show when CB is loaded */}
      {cb && !error && (
      <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 bg-gray-50 border-b">
          <h3 className="text-lg font-semibold text-gray-900">Transaction History</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Year</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                    No transactions yet. Start by banking surplus or applying credits.
                  </td>
                </tr>
              ) : (
                transactions.map((tx, index) => (
                  <tr key={tx.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-3 py-1 text-xs font-medium rounded-full ${
                        tx.type === 'Bank' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        <span className="mr-1">{tx.type === 'Bank' ? '💰' : '📉'}</span>
                        {tx.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {Number(tx.amount).toFixed(2)} tCO₂e
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{tx.year}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(tx.date).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      )}
    </div>
  );
};