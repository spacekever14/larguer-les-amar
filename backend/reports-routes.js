const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const router = express.Router();

// Middleware pour initialiser la base de données
router.use((req, res, next) => {
  req.db = new sqlite3.Database(path.join(__dirname, 'database.sqlite'));
  next();
});

// 1. Statistiques générales (KPIs)
router.get('/overview', (req, res) => {
  const { startDate, endDate } = req.query;
  
  // Par défaut, derniers 30 jours
  const start = startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const end = endDate || new Date().toISOString().split('T')[0];

  const queries = {
    // Chiffre d'affaires total
    totalRevenue: `
      SELECT COALESCE(SUM(total), 0) as revenue 
      FROM orders 
      WHERE date(createdAt) BETWEEN ? AND ? 
      AND status != 'cancelled'
    `,
    
    // Nombre de commandes
    totalOrders: `
      SELECT COUNT(*) as count 
      FROM orders 
      WHERE date(createdAt) BETWEEN ? AND ? 
      AND status != 'cancelled'
    `,
    
    // Clients actifs (ayant passé commande dans la période)
    activeCustomers: `
      SELECT COUNT(DISTINCT userId) as count 
      FROM orders 
      WHERE date(createdAt) BETWEEN ? AND ?
      AND status != 'cancelled'
    `,
    
    // Nombre total de clients
    totalCustomers: `
      SELECT COUNT(*) as count 
      FROM users 
      WHERE role IN ('customer', 'wholesale_customer')
    `,
    
    // Valeur de l'inventaire
    inventoryValue: `
      SELECT 
        COALESCE(SUM(stock * price), 0) as sellValue,
        COALESCE(SUM(stock * COALESCE(supplierPrice, price * 0.6)), 0) as costValue,
        COALESCE(SUM(stock), 0) as totalUnits
      FROM products
    `,
    
    // Produits en rupture
    outOfStock: `
      SELECT COUNT(*) as count 
      FROM products 
      WHERE stock = 0
    `,
    
    // Produits en stock faible
    lowStock: `
      SELECT COUNT(*) as count 
      FROM products 
      WHERE stock > 0 AND stock <= COALESCE(lowStockThreshold, 10)
    `
  };

  Promise.all([
    new Promise((resolve, reject) => {
      req.db.get(queries.totalRevenue, [start, end], (err, row) => {
        if (err) reject(err);
        else resolve(row?.revenue || 0);
      });
    }),
    new Promise((resolve, reject) => {
      req.db.get(queries.totalOrders, [start, end], (err, row) => {
        if (err) reject(err);
        else resolve(row?.count || 0);
      });
    }),
    new Promise((resolve, reject) => {
      req.db.get(queries.activeCustomers, [start, end], (err, row) => {
        if (err) reject(err);
        else resolve(row?.count || 0);
      });
    }),
    new Promise((resolve, reject) => {
      req.db.get(queries.totalCustomers, [], (err, row) => {
        if (err) reject(err);
        else resolve(row?.count || 0);
      });
    }),
    new Promise((resolve, reject) => {
      req.db.get(queries.inventoryValue, [], (err, row) => {
        if (err) reject(err);
        else resolve(row || { sellValue: 0, costValue: 0, totalUnits: 0 });
      });
    }),
    new Promise((resolve, reject) => {
      req.db.get(queries.outOfStock, [], (err, row) => {
        if (err) reject(err);
        else resolve(row?.count || 0);
      });
    }),
    new Promise((resolve, reject) => {
      req.db.get(queries.lowStock, [], (err, row) => {
        if (err) reject(err);
        else resolve(row?.count || 0);
      });
    })
  ]).then(([totalRevenue, totalOrders, activeCustomers, totalCustomers, inventoryValue, outOfStock, lowStock]) => {
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    
    res.json({
      period: { start, end },
      revenue: {
        total: totalRevenue,
        avgOrderValue
      },
      orders: {
        total: totalOrders,
        avgPerDay: totalOrders / Math.max(1, Math.ceil((new Date(end) - new Date(start)) / (1000 * 60 * 60 * 24)))
      },
      customers: {
        active: activeCustomers,
        total: totalCustomers,
        conversionRate: totalCustomers > 0 ? (activeCustomers / totalCustomers * 100) : 0
      },
      inventory: {
        sellValue: inventoryValue.sellValue,
        costValue: inventoryValue.costValue,
        totalUnits: inventoryValue.totalUnits,
        potentialProfit: inventoryValue.sellValue - inventoryValue.costValue,
        outOfStock,
        lowStock
      }
    });
  }).catch(err => {
    console.error('Error fetching overview data:', err);
    res.status(500).json({ error: 'Failed to fetch overview data' });
  });
});

// 2. Évolution des ventes dans le temps
router.get('/sales-timeline', (req, res) => {
  const { startDate, endDate, groupBy } = req.query;
  
  const start = startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const end = endDate || new Date().toISOString().split('T')[0];
  const group = groupBy || 'day'; // day, week, month

  let dateFormat, groupFormat;
  switch (group) {
    case 'week':
      dateFormat = `strftime('%Y-W%W', createdAt)`;
      groupFormat = `strftime('%Y-W%W', createdAt)`;
      break;
    case 'month':
      dateFormat = `strftime('%Y-%m', createdAt)`;
      groupFormat = `strftime('%Y-%m', createdAt)`;
      break;
    default: // day
      dateFormat = `date(createdAt)`;
      groupFormat = `date(createdAt)`;
  }

  const query = `
    SELECT 
      ${groupFormat} as period,
      COUNT(*) as orders,
      COALESCE(SUM(total), 0) as revenue,
      COUNT(DISTINCT userId) as customers,
      COALESCE(AVG(total), 0) as avgOrderValue
    FROM orders 
    WHERE date(createdAt) BETWEEN ? AND ? 
    AND status != 'cancelled'
    GROUP BY ${groupFormat}
    ORDER BY period ASC
  `;

  req.db.all(query, [start, end], (err, rows) => {
    if (err) {
      console.error('Error fetching sales timeline:', err);
      return res.status(500).json({ error: 'Failed to fetch sales timeline' });
    }

    res.json({
      period: { start, end },
      groupBy: group,
      data: rows || []
    });
  });
});

// 3. Performance des produits
router.get('/product-performance', (req, res) => {
  const { startDate, endDate, limit } = req.query;
  
  const start = startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const end = endDate || new Date().toISOString().split('T')[0];
  const maxResults = limit || 50;

  const query = `
    SELECT 
      p.id,
      p.name,
      p.category,
      p.price,
      p.stock,
      p.supplierPrice,
      p.lowStockThreshold,
      COALESCE(SUM(oi.quantity), 0) as totalSales,
      COALESCE(SUM(oi.quantity * oi.price), 0) as revenue,
      COALESCE(COUNT(DISTINCT o.id), 0) as orderCount,
      COALESCE(AVG(oi.price), p.price) as avgSellPrice,
      CASE 
        WHEN p.stock > 0 THEN COALESCE(SUM(oi.quantity), 0) * 1.0 / p.stock 
        ELSE 0 
      END as stockTurnover,
      CASE 
        WHEN COALESCE(p.supplierPrice, p.price * 0.6) > 0 
        THEN (p.price - COALESCE(p.supplierPrice, p.price * 0.6)) * 100.0 / p.price 
        ELSE 0 
      END as profitMargin
    FROM products p
    LEFT JOIN order_items oi ON p.id = oi.productId
    LEFT JOIN orders o ON oi.orderId = o.id 
      AND date(o.createdAt) BETWEEN ? AND ? 
      AND o.status != 'cancelled'
    GROUP BY p.id, p.name, p.category, p.price, p.stock, p.supplierPrice, p.lowStockThreshold
    ORDER BY revenue DESC, totalSales DESC
    LIMIT ?
  `;

  req.db.all(query, [start, end, maxResults], (err, rows) => {
    if (err) {
      console.error('Error fetching product performance:', err);
      return res.status(500).json({ error: 'Failed to fetch product performance' });
    }

    res.json({
      period: { start, end },
      data: rows || []
    });
  });
});

// 4. Analyse de l'inventaire
router.get('/inventory-analysis', (req, res) => {
  const query = `
    SELECT 
      p.*,
      CASE 
        WHEN p.stock = 0 THEN 'out_of_stock'
        WHEN p.stock <= COALESCE(p.lowStockThreshold, 10) THEN 'low_stock'
        WHEN p.stock > COALESCE(p.lowStockThreshold, 10) * 3 THEN 'overstocked'
        ELSE 'normal'
      END as stockStatus,
      p.stock * p.price as sellValue,
      p.stock * COALESCE(p.supplierPrice, p.price * 0.6) as costValue,
      COALESCE(recent_sales.sales_30d, 0) as sales30d,
      CASE 
        WHEN p.stock > 0 AND COALESCE(recent_sales.sales_30d, 0) > 0 
        THEN p.stock * 30.0 / COALESCE(recent_sales.sales_30d, 1)
        ELSE 999 
      END as daysOfStock
    FROM products p
    LEFT JOIN (
      SELECT 
        oi.productId,
        SUM(oi.quantity) as sales_30d
      FROM order_items oi
      JOIN orders o ON oi.orderId = o.id
      WHERE date(o.createdAt) >= date('now', '-30 days')
      AND o.status != 'cancelled'
      GROUP BY oi.productId
    ) recent_sales ON p.id = recent_sales.productId
    ORDER BY 
      CASE 
        WHEN p.stock = 0 THEN 1
        WHEN p.stock <= COALESCE(p.lowStockThreshold, 10) THEN 2
        ELSE 3
      END,
      sellValue DESC
  `;

  req.db.all(query, [], (err, rows) => {
    if (err) {
      console.error('Error fetching inventory analysis:', err);
      return res.status(500).json({ error: 'Failed to fetch inventory analysis' });
    }

    const analysis = {
      products: rows || [],
      summary: {
        total: rows?.length || 0,
        outOfStock: rows?.filter(p => p.stockStatus === 'out_of_stock').length || 0,
        lowStock: rows?.filter(p => p.stockStatus === 'low_stock').length || 0,
        overstocked: rows?.filter(p => p.stockStatus === 'overstocked').length || 0,
        totalSellValue: rows?.reduce((sum, p) => sum + p.sellValue, 0) || 0,
        totalCostValue: rows?.reduce((sum, p) => sum + p.costValue, 0) || 0
      }
    };

    res.json(analysis);
  });
});

// 5. Top produits par différents critères
router.get('/top-products', (req, res) => {
  const { startDate, endDate, metric, limit } = req.query;
  
  const start = startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const end = endDate || new Date().toISOString().split('T')[0];
  const maxResults = limit || 10;
  
  let orderBy;
  switch (metric) {
    case 'quantity':
      orderBy = 'totalSales DESC';
      break;
    case 'orders':
      orderBy = 'orderCount DESC';
      break;
    case 'margin':
      orderBy = 'totalProfit DESC';
      break;
    default: // revenue
      orderBy = 'revenue DESC';
  }

  const query = `
    SELECT 
      p.id,
      p.name,
      p.category,
      p.price,
      p.stock,
      COALESCE(SUM(oi.quantity), 0) as totalSales,
      COALESCE(SUM(oi.quantity * oi.price), 0) as revenue,
      COALESCE(COUNT(DISTINCT o.id), 0) as orderCount,
      COALESCE(SUM(oi.quantity * (oi.price - COALESCE(p.supplierPrice, p.price * 0.6))), 0) as totalProfit
    FROM products p
    LEFT JOIN order_items oi ON p.id = oi.productId
    LEFT JOIN orders o ON oi.orderId = o.id 
      AND date(o.createdAt) BETWEEN ? AND ? 
      AND o.status != 'cancelled'
    GROUP BY p.id, p.name, p.category, p.price, p.stock
    HAVING totalSales > 0
    ORDER BY ${orderBy}
    LIMIT ?
  `;

  req.db.all(query, [start, end, maxResults], (err, rows) => {
    if (err) {
      console.error('Error fetching top products:', err);
      return res.status(500).json({ error: 'Failed to fetch top products' });
    }

    res.json({
      period: { start, end },
      metric: metric || 'revenue',
      data: rows || []
    });
  });
});

// 6. Analyse des clients
router.get('/customer-analysis', (req, res) => {
  const { startDate, endDate } = req.query;
  
  const start = startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const end = endDate || new Date().toISOString().split('T')[0];

  const query = `
    SELECT 
      u.id,
      u.email,
      u.firstName,
      u.lastName,
      u.company,
      u.role,
      u.province,
      COUNT(o.id) as totalOrders,
      COALESCE(SUM(o.total), 0) as totalSpent,
      COALESCE(AVG(o.total), 0) as avgOrderValue,
      MIN(o.createdAt) as firstOrder,
      MAX(o.createdAt) as lastOrder,
      CASE 
        WHEN COUNT(o.id) >= 10 THEN 'vip'
        WHEN COUNT(o.id) >= 5 THEN 'regular'
        WHEN COUNT(o.id) >= 2 THEN 'occasional'
        ELSE 'new'
      END as customerSegment
    FROM users u
    LEFT JOIN orders o ON u.id = o.userId 
      AND date(o.createdAt) BETWEEN ? AND ? 
      AND o.status != 'cancelled'
    WHERE u.role IN ('customer', 'wholesale_customer')
    GROUP BY u.id, u.email, u.firstName, u.lastName, u.company, u.role, u.province
    ORDER BY totalSpent DESC
  `;

  req.db.all(query, [start, end], (err, rows) => {
    if (err) {
      console.error('Error fetching customer analysis:', err);
      return res.status(500).json({ error: 'Failed to fetch customer analysis' });
    }

    const customers = rows || [];
    const summary = {
      total: customers.length,
      active: customers.filter(c => c.totalOrders > 0).length,
      segments: {
        vip: customers.filter(c => c.customerSegment === 'vip').length,
        regular: customers.filter(c => c.customerSegment === 'regular').length,
        occasional: customers.filter(c => c.customerSegment === 'occasional').length,
        new: customers.filter(c => c.customerSegment === 'new').length
      },
      geography: customers.reduce((acc, c) => {
        const province = c.province || 'Non spécifié';
        acc[province] = (acc[province] || 0) + 1;
        return acc;
      }, {})
    };

    res.json({
      period: { start, end },
      customers,
      summary
    });
  });
});

// 7. Export de rapport complet
router.get('/export', (req, res) => {
  const { startDate, endDate, format } = req.query;
  
  const start = startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const end = endDate || new Date().toISOString().split('T')[0];
  const exportFormat = format || 'csv';

  // Utiliser les endpoints existants pour récupérer toutes les données
  Promise.all([
    new Promise((resolve, reject) => {
      req.originalUrl = `/api/reports/overview?startDate=${start}&endDate=${end}`;
      // Simuler l'appel à l'endpoint overview
      // En production, on ferait un appel interne à l'endpoint
      resolve({});
    })
  ]).then(([overview]) => {
    if (exportFormat === 'csv') {
      const csvContent = [
        'RAPPORT COMPLET - LARGUER LES AMAR',
        `Période: ${start} à ${end}`,
        '',
        'INDICATEURS GÉNÉRAUX',
        'Métrique,Valeur',
        // Les données seront remplies par les vrais appels
        'Chiffre d\'affaires,0 CAD',
        'Commandes,0',
        'Clients actifs,0',
        ''
      ].join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="rapport_${start}_${end}.csv"`);
      res.send(csvContent);
    } else {
      res.json({
        period: { start, end },
        generatedAt: new Date().toISOString(),
        overview: {},
        note: 'Export JSON complet - données à implémenter'
      });
    }
  }).catch(err => {
    console.error('Error exporting report:', err);
    res.status(500).json({ error: 'Failed to export report' });
  });
});

// Middleware pour fermer la connexion DB
router.use((req, res, next) => {
  if (req.db) {
    req.db.close();
  }
  next();
});

module.exports = router;
