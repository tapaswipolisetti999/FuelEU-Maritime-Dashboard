// Main dashboard component with tab navigation

import React, { useState } from 'react';
import { Layout, TabNavigation } from '../components/Layout';
import type { TabType } from '@/shared/types';
import { HomeTab } from './HomeTab';
import { RoutesTab } from './RoutesTab';
import { CompareTab } from './CompareTab';
import { BankingTab } from './BankingTab';
import { PoolingTab } from './PoolingTab';

export const Dashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('home');

  const renderTabContent = () => {
    switch (activeTab) {
      case 'home':
        return <HomeTab />;
      case 'routes':
        return <RoutesTab />;
      case 'compare':
        return <CompareTab />;
      case 'banking':
        return <BankingTab />;
      case 'pooling':
        return <PoolingTab />;
      default:
        return <HomeTab />;
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />
        <div className="bg-white rounded-lg shadow p-6">
          {renderTabContent()}
        </div>
      </div>
    </Layout>
  );
};