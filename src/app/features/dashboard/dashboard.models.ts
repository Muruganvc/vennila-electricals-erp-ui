export interface DashboardMetricSet {
  totalProducts: number;
  totalCategories: number;
  totalStockValue: number;
  todaysPurchases: number;
  todaysSales: number;
  monthlySales: number;
  monthlyPurchases: number;
  lowStockProducts: number;
  outOfStockProducts: number;
}

export interface DashboardTransaction {
  id: number;
  reference: string;
  partyName: string;
  date: string;
  amount: number;
  status: string;
}

export interface TopSellingProduct {
  id: number;
  productName: string;
  productCode: string;
  quantitySold: number;
  revenue: number;
}

export interface DashboardSummary extends DashboardMetricSet {
  salesPurchases: { labels: string[]; sales: number[]; purchases: number[] };
  recentSales: DashboardTransaction[];
  recentPurchases: DashboardTransaction[];
  topSellingProducts: TopSellingProduct[];
}
