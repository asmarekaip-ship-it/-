
import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  Employee, Attendance, SalaryAdvance, Customer, Product, Sale, 
  Supplier, MaterialWithdrawal, SupplierPayment, CustomerPayment, Order 
} from '../types';
import { 
  mockEmployees, mockAttendance, mockSalaryAdvances, mockCustomers, 
  mockProducts, mockSales, mockCustomerPayments, mockSuppliers, 
  mockWithdrawals, mockSupplierPayments, mockOrders
} from '../data/mockData';

interface DataContextType {
  employees: Employee[];
  attendanceRecords: Attendance[];
  salaryAdvances: SalaryAdvance[];
  customers: Customer[];
  products: Product[];
  sales: Sale[];
  orders: Order[];
  customerPayments: CustomerPayment[];
  suppliers: Supplier[];
  withdrawals: MaterialWithdrawal[];
  supplierPayments: SupplierPayment[];

  // Actions
  addEmployee: (emp: Employee) => void;
  updateEmployee: (emp: Employee) => void;
  deleteEmployee: (id: number) => void;
  
  addAttendance: (att: Attendance) => void;
  updateAttendance: (att: Attendance) => void;
  
  addSalaryAdvance: (adv: SalaryAdvance) => void;
  
  addCustomer: (cust: Customer) => void;
  updateCustomer: (cust: Customer) => void;
  deleteCustomer: (id: number) => void;

  addProduct: (prod: Product) => void;
  deleteProduct: (id: number) => void;

  addSale: (sale: Sale) => void;
  deleteSale: (id: number) => void;

  addOrder: (order: Order) => void;
  updateOrder: (order: Order) => void;
  deleteOrder: (id: number) => void;
  completeOrder: (orderId: number) => void; // Logic to move Order -> Sales

  addCustomerPayment: (pay: CustomerPayment) => void;
  
  addSupplier: (sup: Supplier) => void;
  updateSupplier: (sup: Supplier) => void;
  deleteSupplier: (id: number) => void;

  addMaterialWithdrawal: (mat: MaterialWithdrawal) => void;
  addSupplierPayment: (pay: SupplierPayment) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Initialize state from LocalStorage or fallback to Mock Data
  const [employees, setEmployees] = useState<Employee[]>(() => {
    const saved = localStorage.getItem('employees');
    return saved ? JSON.parse(saved) : mockEmployees;
  });

  const [attendanceRecords, setAttendanceRecords] = useState<Attendance[]>(() => {
    const saved = localStorage.getItem('attendanceRecords');
    return saved ? JSON.parse(saved) : mockAttendance;
  });

  const [salaryAdvances, setSalaryAdvances] = useState<SalaryAdvance[]>(() => {
    const saved = localStorage.getItem('salaryAdvances');
    return saved ? JSON.parse(saved) : mockSalaryAdvances;
  });

  const [customers, setCustomers] = useState<Customer[]>(() => {
    const saved = localStorage.getItem('customers');
    return saved ? JSON.parse(saved) : mockCustomers;
  });

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('products');
    return saved ? JSON.parse(saved) : mockProducts;
  });

  const [sales, setSales] = useState<Sale[]>(() => {
    const saved = localStorage.getItem('sales');
    return saved ? JSON.parse(saved) : mockSales;
  });
  
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('orders');
    return saved ? JSON.parse(saved) : mockOrders;
  });

  const [customerPayments, setCustomerPayments] = useState<CustomerPayment[]>(() => {
    const saved = localStorage.getItem('customerPayments');
    return saved ? JSON.parse(saved) : mockCustomerPayments;
  });

  const [suppliers, setSuppliers] = useState<Supplier[]>(() => {
    const saved = localStorage.getItem('suppliers');
    return saved ? JSON.parse(saved) : mockSuppliers;
  });

  const [withdrawals, setWithdrawals] = useState<MaterialWithdrawal[]>(() => {
    const saved = localStorage.getItem('withdrawals');
    return saved ? JSON.parse(saved) : mockWithdrawals;
  });

  const [supplierPayments, setSupplierPayments] = useState<SupplierPayment[]>(() => {
    const saved = localStorage.getItem('supplierPayments');
    return saved ? JSON.parse(saved) : mockSupplierPayments;
  });

  // Persistence Effects
  useEffect(() => localStorage.setItem('employees', JSON.stringify(employees)), [employees]);
  useEffect(() => localStorage.setItem('attendanceRecords', JSON.stringify(attendanceRecords)), [attendanceRecords]);
  useEffect(() => localStorage.setItem('salaryAdvances', JSON.stringify(salaryAdvances)), [salaryAdvances]);
  useEffect(() => localStorage.setItem('customers', JSON.stringify(customers)), [customers]);
  useEffect(() => localStorage.setItem('products', JSON.stringify(products)), [products]);
  useEffect(() => localStorage.setItem('sales', JSON.stringify(sales)), [sales]);
  useEffect(() => localStorage.setItem('orders', JSON.stringify(orders)), [orders]);
  useEffect(() => localStorage.setItem('customerPayments', JSON.stringify(customerPayments)), [customerPayments]);
  useEffect(() => localStorage.setItem('suppliers', JSON.stringify(suppliers)), [suppliers]);
  useEffect(() => localStorage.setItem('withdrawals', JSON.stringify(withdrawals)), [withdrawals]);
  useEffect(() => localStorage.setItem('supplierPayments', JSON.stringify(supplierPayments)), [supplierPayments]);

  // Action Implementations
  const addEmployee = (emp: Employee) => setEmployees([...employees, emp]);
  const updateEmployee = (updatedEmp: Employee) => {
    setEmployees(employees.map(e => e.id === updatedEmp.id ? updatedEmp : e));
  };
  const deleteEmployee = (id: number) => {
      setEmployees(employees.filter(e => e.id !== id));
  };

  const addAttendance = (att: Attendance) => setAttendanceRecords([...attendanceRecords, att]);
  const updateAttendance = (updatedAtt: Attendance) => {
      setAttendanceRecords(attendanceRecords.map(a => a.id === updatedAtt.id ? updatedAtt : a));
  }

  const addSalaryAdvance = (adv: SalaryAdvance) => setSalaryAdvances([adv, ...salaryAdvances]);

  const addCustomer = (cust: Customer) => setCustomers([...customers, cust]);
  const updateCustomer = (cust: Customer) => setCustomers(customers.map(c => c.id === cust.id ? cust : c));
  const deleteCustomer = (id: number) => setCustomers(customers.filter(c => c.id !== id));

  const addProduct = (prod: Product) => setProducts([...products, prod]);
  const deleteProduct = (id: number) => setProducts(products.filter(p => p.id !== id));

  const addSale = (sale: Sale) => setSales([sale, ...sales]);
  const deleteSale = (id: number) => setSales(sales.filter(s => s.id !== id));

  const addOrder = (order: Order) => setOrders([order, ...orders]);
  const updateOrder = (order: Order) => setOrders(orders.map(o => o.id === order.id ? order : o));
  const deleteOrder = (id: number) => setOrders(orders.filter(o => o.id !== id));
  
  // CORE LOGIC: Convert Order to Sale (Invoice)
  const completeOrder = (orderId: number) => {
      const order = orders.find(o => o.id === orderId);
      if (!order) return;

      const saleId = Date.now();
      const today = new Date().toISOString().split('T')[0];

      // 1. Create Sale Record
      const newSale: Sale = {
          id: saleId,
          customerId: order.customerId,
          items: [{
              productName: order.productName + (order.details ? ` (${order.details})` : ''),
              quantity: order.quantity,
              unitPrice: order.totalPrice / order.quantity,
              cost: 0 // Cost can be calculated from materials if linked, but for now 0
          }],
          totalAmount: order.totalPrice,
          amountPaid: order.deposit, // The deposit acts as the initial payment
          saleDate: today,
          status: order.deposit >= order.totalPrice ? 'مدفوع' : order.deposit > 0 ? 'جزئي' : 'غير مدفوع'
      };
      setSales([newSale, ...sales]);

      // 2. Record the Deposit as a Payment (if not already done manually, usually better to record it now attached to the Invoice)
      if (order.deposit > 0) {
          const newPayment: CustomerPayment = {
              id: saleId + 1,
              customerId: order.customerId,
              amount: order.deposit,
              date: today,
              note: `ترحيل عربون طلبية رقم #${order.id}`
          };
          setCustomerPayments([newPayment, ...customerPayments]);
      }

      // 3. Update Order Status
      const updatedOrder = { ...order, status: 'تم التسليم' as const };
      setOrders(orders.map(o => o.id === orderId ? updatedOrder : o));
  };

  const addCustomerPayment = (pay: CustomerPayment) => setCustomerPayments([pay, ...customerPayments]);

  const addSupplier = (sup: Supplier) => setSuppliers([...suppliers, sup]);
  const updateSupplier = (sup: Supplier) => setSuppliers(suppliers.map(s => s.id === sup.id ? sup : s));
  const deleteSupplier = (id: number) => setSuppliers(suppliers.filter(s => s.id !== id));

  const addMaterialWithdrawal = (mat: MaterialWithdrawal) => setWithdrawals([mat, ...withdrawals]);
  const addSupplierPayment = (pay: SupplierPayment) => setSupplierPayments([pay, ...supplierPayments]);

  return (
    <DataContext.Provider value={{
      employees, attendanceRecords, salaryAdvances, customers, products, sales, orders, customerPayments, suppliers, withdrawals, supplierPayments,
      addEmployee, updateEmployee, deleteEmployee, addAttendance, updateAttendance, addSalaryAdvance,
      addCustomer, updateCustomer, deleteCustomer,
      addProduct, deleteProduct,
      addSale, deleteSale,
      addOrder, updateOrder, deleteOrder, completeOrder,
      addCustomerPayment,
      addSupplier, updateSupplier, deleteSupplier,
      addMaterialWithdrawal, addSupplierPayment
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
