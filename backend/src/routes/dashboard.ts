import { Router, Request, Response } from 'express';
import db from '../db/sqlite.js';

const router = Router();

// GET /api/dashboard/kpi
router.get('/kpi', (req: Request, res: Response) => {
  try {
    const { outletId, date } = req.query;
    
    // Default to today if no date provided
    const targetDate = date ? String(date) : new Date().toISOString().slice(0, 10);
    
    let queryFilter = "date(created_at) = ?";
    let params: any[] = [targetDate];

    if (outletId) {
      queryFilter += " AND outlet_id = ?";
      params.push(outletId);
    }

    // Hitung KPI harian (Abaikan pesanan voided/cancelled)
    const kpiRow = db.prepare(`
      SELECT 
        COUNT(id) as total_orders,
        SUM(total) as gross_revenue,
        SUM(subtotal - discount_amount) as net_revenue,
        SUM(discount_amount) as total_discounts
      FROM orders 
      WHERE ${queryFilter} AND status NOT IN ('voided', 'cancelled')
    `).get(...params) as any;

    const totalOrders = kpiRow?.total_orders || 0;
    const grossRevenue = kpiRow?.gross_revenue || 0;
    const netRevenue = kpiRow?.net_revenue || 0;
    const totalDiscounts = kpiRow?.total_discounts || 0;
    const averageOrderValue = totalOrders > 0 ? (grossRevenue / totalOrders) : 0;

    // Hitung Metode Pembayaran
    const paymentMethods = db.prepare(`
      SELECT p.method, SUM(p.amount) as total_amount
      FROM payments p
      JOIN orders o ON p.order_id = o.id
      WHERE date(o.created_at) = ? AND o.status NOT IN ('voided', 'cancelled')
      ${outletId ? "AND o.outlet_id = ?" : ""}
      GROUP BY p.method
    `).all(...(outletId ? [targetDate, outletId] : [targetDate])) as any[];

    res.json({
      success: true,
      data: {
        date: targetDate,
        totalOrders,
        grossRevenue,
        netRevenue,
        totalDiscounts,
        averageOrderValue,
        paymentMethods
      }
    });

  } catch (error) {
    console.error('KPI Error:', error);
    res.status(500).json({ success: false, error: 'Gagal mengambil metrik KPI' });
  }
});

// GET /api/dashboard/recent-orders
router.get('/recent-orders', (req: Request, res: Response) => {
  try {
    const { outletId, limit } = req.query;
    const limitNum = parseInt(String(limit)) || 10;
    
    let queryFilter = "1=1";
    let params: any[] = [];

    if (outletId) {
      queryFilter += " AND o.outlet_id = ?";
      params.push(outletId);
    }

    // Ambil order terakhir beserta nama kasirnya
    const recentOrders = db.prepare(`
      SELECT o.id, o.order_number, o.type, o.status, o.total, o.created_at, u.name as cashier_name
      FROM orders o
      LEFT JOIN users u ON u.id = o.user_id
      WHERE ${queryFilter}
      ORDER BY o.created_at DESC
      LIMIT ?
    `).all(...params, limitNum);

    res.json({
      success: true,
      data: recentOrders
    });

  } catch (error) {
    console.error('Recent Orders Error:', error);
    res.status(500).json({ success: false, error: 'Gagal mengambil recent orders' });
  }
});

export default router;
