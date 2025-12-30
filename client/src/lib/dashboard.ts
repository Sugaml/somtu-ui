export interface LibraryDashboardStats {
    activeStudents: number;
    availableBooks: number;
    borrowedBooks: number;
    overdueBooks: number;
    pendingRequests: number;
    totalBooks: number;
    totalFines: number;
    totalStudents: number;
  }

// Define the type
export interface BookByProgramStat {
  program: string;
  count: number;
}

export type BookByProgramStats = BookByProgramStat[];
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string;


export const fetchLibraryDashboardStats = async function fetchBorrowedBookStats(token: string): Promise<LibraryDashboardStats | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/reports/dashboard-stats`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
  
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
  
      const json = await response.json();
  
      if (json.error === 0 && json.data) {
        return json.data as LibraryDashboardStats;
      } else {
        console.error('API error or no data:', json.message);
        return null;
      }
    } catch (error) {
      console.error('Fetch error:', error);
      return null;
    }
}

// Fetch function
export const fetchBooksByProgramStats = async function fetchBooksByProgramStats(
  token: string
): Promise<BookByProgramStats | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/reports/program-stats`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const json = await response.json();

    if (json.error === 0 && Array.isArray(json.data)) {
      return json.data as BookByProgramStats;
    } else {
      console.error('API error or unexpected data format:', json.message);
      return null;
    }
  } catch (error) {
    console.error('Fetch error:', error);
    return null;
  }
};


// Define the interface
interface ChartData {
  month: string;
  date: string;
  borrowed: number;
  returned: number;
  due: number;
  requests: number;
  totalStudents: number;
  booksAdded: number;
}

export type ChartDataStats = ChartData[];

export type ChartRange = 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'custom';

export interface ChartStatsParams {
  range: ChartRange;
  startDate?: string; // YYYY-MM-DD (required if range === 'custom')
  endDate?: string;   // YYYY-MM-DD (required if range === 'custom')
}

export const fetchChartStats = async function fetchChartStats(
  token: string,
  params: ChartStatsParams
): Promise<ChartDataStats> {
  try {
    const url = new URL(`${API_BASE_URL}/reports/chart-stats`);
    // Attach query params for desired granularity/date range
    if (params?.range) url.searchParams.append('range', params.range);
    if (params?.range === 'custom') {
      if (params.startDate) url.searchParams.append('start_date', params.startDate);
      if (params.endDate) url.searchParams.append('end_date', params.endDate);
    }

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const json = await response.json();

    if (json.error === 0 && Array.isArray(json.data)) {
      return json.data as ChartDataStats;
    } else {
      console.error('API error or unexpected data format:', json.message);
      return []; // 👈 return empty array instead of null
    }
  } catch (error) {
    console.error('Fetch error:', error);
    return []; // 👈 return empty array instead of null
  }
};
