export enum Tab {
  TABLES = 'tables',
  BILLS = 'bills',
  FINANCE = 'finance',
  MINE = 'mine'
}

export interface NavItem {
  id: Tab;
  label: string;
  icon: string;
}

export interface Dish {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  stock: number;
  status: 'available' | 'low' | 'out';
}

export interface Table {
  id: string;
  name: string;
  type: 'hall' | 'room';
  status: 'empty' | 'occupied' | 'cleaning';
  pax: number;
  time?: string;
  amount?: number;
}
