
export interface Employee {
  id: number;
  name: string;
  position: string;
  salary: number;
  hireDate: string;
  workStartTime: string;
  workEndTime: string;
  status: 'active' | 'inactive';
}

export interface Attendance {
  id: number;
  employeeId: number;
  date: string;
  clockIn: string;
  clockOut: string | null;
}

export interface SalaryAdvance {
  id: number;
  employeeId: number;
  date: string;
  amount: number;
  reason: string;
}

export interface Customer {
  id: number;
  name: string;
  type: 'تاجر' | 'فرد';
  phone: string;
  address: string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  cost: number;
}

export interface SaleItem {
  productId?: number; // Optional now
  productName: string; // Direct name
  cost: number; // Cost price (wholesale)
  quantity: number;
  unitPrice: number; // Selling price
}

export interface Sale {
  id: number;
  customerId: number;
  items: SaleItem[];
  totalAmount: number;
  amountPaid: number;
  saleDate: string;
  status: 'مدفوع' | 'جزئي' | 'غير مدفوع';
}

export interface Order {
  id: number;
  customerId: number;
  productName: string;
  details: string;
  quantity: number;
  totalPrice: number;
  deposit: number; // Down payment
  orderDate: string;
  deliveryDate: string;
  status: 'قيد التنفيذ' | 'جاهز للتسليم' | 'تم التسليم' | 'ملغي';
  notes: string;
}

export interface CustomerPayment {
    id: number;
    customerId: number;
    amount: number;
    date: string;
    note: string;
}

export interface Supplier {
  id: number;
  name: string;
  material: string;
  phone: string;
  address: string;
}

export interface MaterialWithdrawal {
    id: number;
    supplierId: number;
    material: string;
    quantity: number;
    unit: string;
    cost: number;
    date: string;
}

export interface SupplierPayment {
    id: number;
    supplierId: number;
    amount: number;
    date: string;
    note: string;
}
