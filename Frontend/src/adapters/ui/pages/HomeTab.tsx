import React from 'react';

export const HomeTab: React.FC = () => {
  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-8 rounded-xl">
        <h1 className="text-3xl font-bold mb-4">FuelEU Maritime Compliance Platform</h1>
        <p className="text-xl opacity-90">
          Manage shipping compliance with GHG intensity targets, banking, and pooling
        </p>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Routes */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
          <div className="flex items-center mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <span className="text-2xl">🚢</span>
            </div>
            <h3 className="text-xl font-semibold ml-4">Routes Management</h3>
          </div>
          <p className="text-gray-600 mb-4">
            Track shipping routes with fuel consumption, GHG intensity, and compliance balance calculations.
          </p>
          <ul className="text-sm text-gray-500 space-y-1">
            <li>• View route data and emissions</li>
            <li>• Set baseline routes for comparison</li>
            <li>• Calculate compliance balance (CB)</li>
          </ul>
        </div>

        {/* Banking */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
          <div className="flex items-center mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <span className="text-2xl">💰</span>
            </div>
            <h3 className="text-xl font-semibold ml-4">Banking (Article 20)</h3>
          </div>
          <p className="text-gray-600 mb-4">
            Bank surplus compliance credits and apply them to cover future deficits.
          </p>
          <ul className="text-sm text-gray-500 space-y-1">
            <li>• Bank surplus CB for future use</li>
            <li>• Apply banked credits to deficits</li>
            <li>• Track banking transactions</li>
          </ul>
        </div>

        {/* Pooling */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
          <div className="flex items-center mb-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <span className="text-2xl">🔄</span>
            </div>
            <h3 className="text-xl font-semibold ml-4">Pooling (Article 21)</h3>
          </div>
          <p className="text-gray-600 mb-4">
            Share compliance credits within operator pools to optimize overall compliance.
          </p>
          <ul className="text-sm text-gray-500 space-y-1">
            <li>• Create pools with multiple ships</li>
            <li>• Redistribute credits automatically</li>
            <li>• Ensure pool compliance ≥ 0</li>
          </ul>
        </div>
      </div>

      {/* Regulations Overview */}
      <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
        <h2 className="text-2xl font-bold mb-6 text-center">FuelEU Maritime Regulations</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Article 20 */}
          <div className="space-y-4">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center font-bold">
                20
              </div>
              <h3 className="text-xl font-semibold ml-3">Banking Rules</h3>
            </div>
            
            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <h4 className="font-medium text-green-800 mb-2">Key Rules:</h4>
              <ul className="text-sm text-green-700 space-y-1">
                <li>• Only surplus CB can be banked</li>
                <li>• Bank from current year only</li>
                <li>• Apply to current/future years only</li>
                <li>• No borrowing from future years</li>
                <li>• Maximum 2 years banking period</li>
              </ul>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-medium text-gray-800 mb-2">Formula:</h4>
              <code className="text-sm bg-white px-2 py-1 rounded border">
                CB = (Target - Actual) × Energy × 41000 / 1M
              </code>
            </div>
          </div>

          {/* Article 21 */}
          <div className="space-y-4">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-purple-500 text-white rounded-full flex items-center justify-center font-bold">
                21
              </div>
              <h3 className="text-xl font-semibold ml-3">Pooling Rules</h3>
            </div>
            
            <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
              <h4 className="font-medium text-purple-800 mb-2">Key Rules:</h4>
              <ul className="text-sm text-purple-700 space-y-1">
                <li>• Pool total CB must be ≥ 0</li>
                <li>• Deficit ships cannot exit worse</li>
                <li>• Surplus ships cannot go negative</li>
                <li>• Same operator/compliance entity</li>
                <li>• Greedy allocation algorithm</li>
              </ul>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-medium text-gray-800 mb-2">Constraints:</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• ∑ CB_pool ≥ 0 (total compliance)</li>
                <li>• CB_after ≥ CB_before (for deficits)</li>
                <li>• CB_after ≥ 0 (for surplus)</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg text-center border border-blue-200">
          <div className="text-2xl font-bold text-blue-600">89.34</div>
          <div className="text-sm text-blue-500">Target Intensity</div>
          <div className="text-xs text-gray-500">gCO₂e/MJ</div>
        </div>
        <div className="bg-green-50 p-4 rounded-lg text-center border border-green-200">
          <div className="text-2xl font-bold text-green-600">2024</div>
          <div className="text-sm text-green-500">Compliance Year</div>
          <div className="text-xs text-gray-500">Current Period</div>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg text-center border border-purple-200">
          <div className="text-2xl font-bold text-purple-600">41000</div>
          <div className="text-sm text-purple-500">Energy Factor</div>
          <div className="text-xs text-gray-500">MJ/tonne fuel</div>
        </div>
        <div className="bg-orange-50 p-4 rounded-lg text-center border border-orange-200">
          <div className="text-2xl font-bold text-orange-600">2</div>
          <div className="text-sm text-orange-500">Max Banking</div>
          <div className="text-xs text-gray-500">Years</div>
        </div>
      </div>
    </div>
  );
};