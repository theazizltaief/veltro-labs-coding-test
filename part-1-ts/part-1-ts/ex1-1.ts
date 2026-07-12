const rawOrders = [
    { id: 'ord-001', customerId: 'cust-1', items: 3, total: 150.50, status: 'delivered', createdAt: '2024-01-15' },
    { id: 'ord-002', customerId: 'cust-2', items: 1, total: 45.00, status: 'pending', createdAt: '2024-01-16' },
    { id: null, customerId: 'cust-1', items: 2, total: 89.99, status: 'shipped', createdAt: '2024-01-17' },
    { id: 'ord-004', customerId: 'cust-3', items: 5, total: -10.00, status: 'delivered', createdAt: '2024-01-18' },
    { id: 'ord-005', customerId: 'cust-2', items: 2, total: 120.00, status: 'unknown', createdAt: '2024-01-19' },
    { id: 'ord-006', customerId: 'cust-1', items: 1, total: 55.00, status: 'cancelled', createdAt: '2024-01-20' },
    { id: 'ord-007', customerId: 'cust-3', items: 4, total: 299.99, status: 'delivered', createdAt: '2024-01-21' },
    { id: 'ord-008', customerId: 'cust-2', items: 2, total: 75.50, status: 'shipped', createdAt: '2024-01-22' },
];

interface RawOrder {
 id: string | null;
 customerId: string;
 items: number;
 total: number;
 status: string;
 createdAt: string;
}
interface CustomerSummary {
 customerId: string;
 totalSpent: number;
 orderCount: number;
 averageOrderValue: number;
}
type OrderStatus = 'pending' | 'shipped' | 'delivered' | 'cancelled';
const VALID_STATUSES: OrderStatus[] = ['pending', 'shipped', 'delivered', 'cancelled'];


function processOrders(orders: RawOrder[], topN: number = 3): CustomerSummary[]{
    const validOrders = orders.filter (order =>
        order.id !==null &&
        order.total > 0 &&
        VALID_STATUSES.includes(order.status as OrderStatus) // first step
    )
    const validOrdersGroup = Map.groupBy(validOrders, (order) => order.customerId) // second step

    const customerSummaries: CustomerSummary[] = Array.from(validOrdersGroup, ([customerId, orders]) => { // third step
        const totalSpent = orders.reduce((sum, order) => sum + order.total, 0);
        const orderCount = orders.length;
        const averageOrderValue = totalSpent / orderCount;
        return { customerId, totalSpent, orderCount, averageOrderValue };
    });
    //  Sort customers by totalSpent descending
    customerSummaries.sort((a,b) => b.totalSpent-a.totalSpent)
    return customerSummaries.slice (0, topN)
}
