
import { Employee, Attendance, SalaryAdvance, Customer, Product, Sale, Supplier, MaterialWithdrawal, SupplierPayment, CustomerPayment, Order } from '../types';

export const mockEmployees: Employee[] = [
  { id: 1, name: 'أحمد محمود', position: 'نجار', salary: 160, hireDate: '2022-01-15', workStartTime: '08:00', workEndTime: '17:00', status: 'active' },
  { id: 2, name: 'سارة علي', position: 'منجد', salary: 120, hireDate: '2022-03-10', workStartTime: '09:00', workEndTime: '18:00', status: 'active' },
  { id: 3, name: 'محمد حسين', position: 'مسؤول مبيعات', salary: 180, hireDate: '2021-11-20', workStartTime: '09:00', workEndTime: '17:00', status: 'active' },
  { id: 4, name: 'فاطمة خالد', position: 'محاسبة', salary: 150, hireDate: '2023-02-01', workStartTime: '08:30', workEndTime: '16:30', status: 'active' },
  { id: 5, name: 'علي رضا', position: 'سائق', salary: 110, hireDate: '2022-08-05', workStartTime: '07:00', workEndTime: '15:00', status: 'inactive' },
];

export const mockAttendance: Attendance[] = [
  { id: 1, employeeId: 1, date: '2024-05-20', clockIn: '08:00', clockOut: '17:00' },
  { id: 2, employeeId: 2, date: '2024-05-20', clockIn: '08:05', clockOut: '17:02' },
  { id: 3, employeeId: 3, date: '2024-05-20', clockIn: '08:00', clockOut: null },
  { id: 4, employeeId: 1, date: '2024-05-19', clockIn: '07:55', clockOut: '17:05' },
  { id: 5, employeeId: 1, date: '2024-05-18', clockIn: '08:10', clockOut: '16:50' },
  { id: 6, employeeId: 3, date: '2024-05-19', clockIn: '09:00', clockOut: '18:00' },
];

export const mockSalaryAdvances: SalaryAdvance[] = [
  { id: 1, employeeId: 2, date: '2024-04-15', amount: 50, reason: 'ظرف شخصي' },
  { id: 2, employeeId: 4, date: '2024-05-10', amount: 10, reason: 'سلفة غذاء' },
  { id: 3, employeeId: 1, date: '2024-05-05', amount: 20, reason: 'بنزين' },
];

export const mockCustomers: Customer[] = [
  { id: 1, name: 'جاليري عمان الحديث', type: 'تاجر', phone: '0791234567', address: 'عمان, شارع مكة' },
  { id: 2, name: 'مفروشات الشمال', type: 'تاجر', phone: '0789876543', address: 'إربد, شارع الحصن' },
  { id: 3, name: 'خالد عبد العزيز', type: 'فرد', phone: '0771234567', address: 'الزرقاء الجديدة' },
];

export const mockProducts: Product[] = [
    { id: 1, name: 'طقم كنب كلاسيك ٧ مقاعد', description: 'خشب زان، قماش مخمل', price: 1200, cost: 800 },
    { id: 2, name: 'طقم كنب مودرن ٥ مقاعد', description: 'أرجل ستيل، قماش كتان', price: 850, cost: 550 },
    { id: 3, name: 'كرسي مفرد (Armchair)', description: 'تصميم انتيك، جلد طبيعي', price: 250, cost: 150 },
];

export const mockSales: Sale[] = [
  { 
    id: 1, 
    customerId: 1, 
    items: [{ productId: 1, productName: 'طقم كنب كلاسيك ٧ مقاعد', quantity: 5, unitPrice: 1200, cost: 800 }],
    totalAmount: 6000, 
    amountPaid: 3000, 
    saleDate: '2024-05-12', 
    status: 'جزئي' 
  },
  { 
    id: 2, 
    customerId: 3, 
    items: [
        { productId: 2, productName: 'طقم كنب مودرن ٥ مقاعد', quantity: 1, unitPrice: 850, cost: 550 }, 
        { productId: 3, productName: 'كرسي مفرد (Armchair)', quantity: 2, unitPrice: 250, cost: 150 }
    ],
    totalAmount: 1350, 
    amountPaid: 1350, 
    saleDate: '2024-05-18', 
    status: 'مدفوع' 
  },
  { 
    id: 3, 
    customerId: 2, 
    items: [{ productId: 1, productName: 'طقم كنب كلاسيك ٧ مقاعد', quantity: 2, unitPrice: 1150, cost: 800 }],
    totalAmount: 2300, 
    amountPaid: 0, 
    saleDate: '2024-05-20', 
    status: 'غير مدفوع' 
  },
  { 
    id: 4, 
    customerId: 1, 
    items: [{ productId: 3, productName: 'كرسي مفرد (Armchair)', quantity: 4, unitPrice: 250, cost: 150 }],
    totalAmount: 1000, 
    amountPaid: 0, 
    saleDate: '2024-05-21', 
    status: 'غير مدفوع' 
  },
];

export const mockOrders: Order[] = [
    {
        id: 1,
        customerId: 3,
        productName: 'غرفة سفرة 8 كراسي',
        details: 'خشب بلوط، قماش لون بيج رقم 405، أرجل حفر',
        quantity: 1,
        totalPrice: 1500,
        deposit: 500,
        orderDate: '2024-05-22',
        deliveryDate: '2024-06-01',
        status: 'قيد التنفيذ',
        notes: 'الاستعجال في التنجيد'
    },
    {
        id: 2,
        customerId: 2,
        productName: 'طقم كورنر حرف L',
        details: 'مقاس 3x3 متر، لون رمادي غامق، اسفنج ضغط 14',
        quantity: 2,
        totalPrice: 1800,
        deposit: 0,
        orderDate: '2024-05-23',
        deliveryDate: '2024-05-30',
        status: 'جاهز للتسليم',
        notes: ''
    }
];

export const mockCustomerPayments: CustomerPayment[] = [
    { id: 1, customerId: 1, amount: 2000, date: '2024-05-15', note: 'دفعة تحت الحساب - كليك' },
    { id: 2, customerId: 1, amount: 1000, date: '2024-05-20', note: 'دفعة نقدية' },
    { id: 3, customerId: 3, amount: 1350, date: '2024-05-18', note: 'سداد كامل الفاتورة #2' },
];

export const mockSuppliers: Supplier[] = [
    { id: 1, name: 'منجرة الوحدات المركزية', material: 'خشب زان ولاتيه', phone: '0795556677', address: 'الوحدات' },
    { id: 2, name: 'مؤسسة الأقمشة الأوروبية', material: 'أقمشة ومخمل', phone: '0788899900', address: 'البيادر - المنطقة الصناعية' },
    { id: 3, name: 'مصنع الإسفنج الأردني', material: 'إسفنج ضغط عالي', phone: '0777788899', address: 'سحاب - مدينة الملك عبدالله الصناعية' },
];

export const mockWithdrawals: MaterialWithdrawal[] = [
    {id: 1, supplierId: 1, material: 'خشب زان', quantity: 50, unit: 'لوح', cost: 750, date: '2024-05-15'},
    {id: 2, supplierId: 2, material: 'قماش مخمل أزرق', quantity: 100, unit: 'متر', cost: 400, date: '2024-05-16'},
    {id: 3, supplierId: 1, material: 'خشب سويدي', quantity: 20, unit: 'لوح', cost: 200, date: '2024-05-19'},
];

export const mockSupplierPayments: SupplierPayment[] = [
    { id: 1, supplierId: 1, amount: 400, date: '2024-05-17', note: 'دفعة أولى' },
    { id: 2, supplierId: 2, amount: 400, date: '2024-05-18', note: 'تصفية حساب فاتورة رقم 2' },
];
