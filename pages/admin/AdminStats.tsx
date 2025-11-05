
import React from 'react';
import { useFirebaseData } from '../../hooks/useFirebaseData';
import { Transaction, OperationalCost } from '../../types';
import Spinner from '../../components/ui/Spinner';
import { ArrowTrendingUpIcon, ArrowTrendingDownIcon, BanknotesIcon, CurrencyDollarIcon } from '@heroicons/react/24/outline';

const StatCard: React.FC<{ title: string; value: string; icon: React.ReactNode }> = ({ title, value, icon }) => (
  <div className="bg-white p-6 rounded-lg shadow-md flex items-center space-x-4">
    <div className="bg-[#f1e0c6] p-3 rounded-full">
      {icon}
    </div>
    <div>
      <p className="text-sm text-gray-500">{title}</p>
      <p className="text-2xl font-bold text-[#6B4226]">{value}</p>
    </div>
  </div>
);

const AdminStats: React.FC = () => {
  const { data: transactions, loading: loadingTransactions } = useFirebaseData<Transaction>('transactions');
  const { data: costs, loading: loadingCosts } = useFirebaseData<OperationalCost>('operationalCosts');

  if (loadingTransactions || loadingCosts) {
    return <div className="flex justify-center items-center h-full"><Spinner size="lg" /></div>;
  }

  const totalRevenue = transactions.reduce((sum, t) => sum + t.total, 0);
  const totalHpp = transactions.reduce((sum, t) => sum + t.hpp, 0);
  const totalOperationalCosts = costs.reduce((sum, c) => sum + c.amount, 0);
  const grossProfit = totalRevenue - totalHpp;
  const netProfit = grossProfit - totalOperationalCosts;
  
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
  };

  return (
    <div className="container mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Revenue" 
          value={formatCurrency(totalRevenue)}
          icon={<BanknotesIcon className="h-8 w-8 text-[#6B4226]" />}
        />
        <StatCard 
          title="Total HPP (Modal)" 
          value={formatCurrency(totalHpp)}
          icon={<ArrowTrendingDownIcon className="h-8 w-8 text-red-600" />}
        />
        <StatCard 
          title="Gross Profit" 
          value={formatCurrency(grossProfit)}
          icon={<ArrowTrendingUpIcon className="h-8 w-8 text-green-600" />}
        />
        <StatCard 
          title="Net Profit" 
          value={formatCurrency(netProfit)}
          icon={<CurrencyDollarIcon className="h-8 w-8 text-blue-600" />}
        />
      </div>

       <div className="mt-8 bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-[#6B4226] mb-4">Profit & Loss Summary</h2>
            <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b">
                    <span className="text-gray-600">Total Revenue</span>
                    <span className="font-semibold text-green-600">{formatCurrency(totalRevenue)}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b">
                    <span className="text-gray-600">Cost of Goods Sold (HPP)</span>
                    <span className="font-semibold text-red-600">- {formatCurrency(totalHpp)}</span>
                </div>
                <div className="flex justify-between items-center py-2 font-bold text-lg border-b">
                    <span className="text-gray-800">Gross Profit</span>
                    <span className="text-gray-800">{formatCurrency(grossProfit)}</span>
                </div>
                 <div className="flex justify-between items-center py-2 border-b">
                    <span className="text-gray-600">Operational Costs</span>
                    <span className="font-semibold text-red-600">- {formatCurrency(totalOperationalCosts)}</span>
                </div>
                 <div className="flex justify-between items-center py-3 font-bold text-xl bg-[#f1e0c6] px-4 rounded-md">
                    <span className="text-[#6B4226]">Net Profit (Laba Bersih)</span>
                    <span className="text-[#6B4226]">{formatCurrency(netProfit)}</span>
                </div>
            </div>
        </div>

    </div>
  );
};

export default AdminStats;
