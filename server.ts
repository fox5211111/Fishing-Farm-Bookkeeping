import express from "express";
import { createServer as createViteServer } from "vite";
import db from "./db";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- API Routes ---

  // Income Types
  app.get("/api/income-types", (req, res) => {
    try {
      const rows = db.prepare("SELECT * FROM income_type WHERE is_deleted = 0").all();
      res.json(rows);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/income-types", (req, res) => {
    try {
      const { name, unit } = req.body;
      const info = db.prepare("INSERT INTO income_type (name, unit) VALUES (?, ?)").run(name, unit);
      res.json({ id: info.lastInsertRowid });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/income-types/:id", (req, res) => {
    try {
      db.prepare("UPDATE income_type SET is_deleted = 1 WHERE id = ?").run(Number(req.params.id));
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Expense Types
  app.get("/api/expense-types", (req, res) => {
    try {
      const rows = db.prepare("SELECT * FROM expense_type WHERE is_deleted = 0").all();
      res.json(rows);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/expense-types", (req, res) => {
    try {
      const { name } = req.body;
      const info = db.prepare("INSERT INTO expense_type (name) VALUES (?)").run(name);
      res.json({ id: info.lastInsertRowid });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/expense-types/:id", (req, res) => {
    try {
      db.prepare("UPDATE expense_type SET is_deleted = 1 WHERE id = ?").run(Number(req.params.id));
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Fish Types
  app.get("/api/fish-types", (req, res) => {
    try {
      const rows = db.prepare("SELECT * FROM fish_type WHERE is_deleted = 0").all();
      res.json(rows);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/fish-types", (req, res) => {
    try {
      const { name } = req.body;
      const info = db.prepare("INSERT INTO fish_type (name) VALUES (?)").run(name);
      res.json({ id: info.lastInsertRowid });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/fish-types/:id", (req, res) => {
    try {
      db.prepare("UPDATE fish_type SET is_deleted = 1 WHERE id = ?").run(Number(req.params.id));
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Income
  app.get("/api/income", (req, res) => {
    try {
      const { startDate, endDate } = req.query;
      let query = "SELECT i.*, t.name as type_name, t.unit as type_unit FROM income i JOIN income_type t ON i.type_id = t.id";
      const params = [];
      
      if (startDate && endDate) {
        query += " WHERE i.date BETWEEN ? AND ?";
        params.push(startDate, endDate);
      }
      
      query += " ORDER BY i.date DESC, i.created_at DESC";
      const rows = db.prepare(query).all(...params);
      res.json(rows);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/income", (req, res) => {
    try {
      const { date, type_id, quantity, unit_price, total_amount, note } = req.body;
      const info = db.prepare(
        "INSERT INTO income (date, type_id, quantity, unit_price, total_amount, note) VALUES (?, ?, ?, ?, ?, ?)"
      ).run(date, type_id, quantity, unit_price, total_amount, note);
      res.json({ id: info.lastInsertRowid });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/income/:id", (req, res) => {
    try {
      db.prepare("DELETE FROM income WHERE id = ?").run(Number(req.params.id));
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Expense
  app.get("/api/expense", (req, res) => {
    try {
      const { startDate, endDate } = req.query;
      let query = "SELECT e.*, t.name as type_name FROM expense e JOIN expense_type t ON e.type_id = t.id";
      const params = [];

      if (startDate && endDate) {
        query += " WHERE e.date BETWEEN ? AND ?";
        params.push(startDate, endDate);
      }

      query += " ORDER BY e.date DESC, e.created_at DESC";
      const rows = db.prepare(query).all(...params);
      res.json(rows);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/expense", (req, res) => {
    try {
      const { date, type_id, amount, note } = req.body;
      const info = db.prepare(
        "INSERT INTO expense (date, type_id, amount, note) VALUES (?, ?, ?, ?)"
      ).run(date, type_id, amount, note);
      res.json({ id: info.lastInsertRowid });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/expense/:id", (req, res) => {
    try {
      db.prepare("DELETE FROM expense WHERE id = ?").run(Number(req.params.id));
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Fish Operations
  app.get("/api/fish-operations", (req, res) => {
    try {
      const { startDate, endDate, type } = req.query;
      let query = "SELECT f.*, t.name as fish_name FROM fish_operation f JOIN fish_type t ON f.fish_type_id = t.id";
      const params = [];
      const conditions = [];

      if (startDate && endDate) {
        conditions.push("f.date BETWEEN ? AND ?");
        params.push(startDate, endDate);
      }
      
      if (type) {
        conditions.push("f.operation_type = ?");
        params.push(type);
      }

      if (conditions.length > 0) {
        query += " WHERE " + conditions.join(" AND ");
      }

      query += " ORDER BY f.date DESC, f.created_at DESC";
      const rows = db.prepare(query).all(...params);
      res.json(rows);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/fish-operations", (req, res) => {
    try {
      const { date, fish_type_id, operation_type, quantity, weight, unit_price, total_amount, note } = req.body;
      
      const transaction = db.transaction(() => {
        const info = db.prepare(
          "INSERT INTO fish_operation (date, fish_type_id, operation_type, quantity, weight, unit_price, total_amount, note) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
        ).run(date, fish_type_id, operation_type, quantity, weight, unit_price, total_amount, note);
        
        // Auto-create expense record
        let expenseTypeName = '';
        if (operation_type === 'stocking') expenseTypeName = '购鱼'; // Buying fish
        if (operation_type === 'retrieving') expenseTypeName = '回鱼'; // Buying back fish
        
        if (expenseTypeName) {
          let expenseType = db.prepare("SELECT id FROM expense_type WHERE name = ?").get(expenseTypeName) as {id: number} | undefined;
          if (!expenseType) {
             const infoType = db.prepare("INSERT INTO expense_type (name) VALUES (?)").run(expenseTypeName);
             expenseType = { id: Number(infoType.lastInsertRowid) };
          }
          
          db.prepare(
            "INSERT INTO expense (date, type_id, amount, note) VALUES (?, ?, ?, ?)"
          ).run(date, expenseType.id, total_amount, `自动生成: ${expenseTypeName} - ${note || ''}`);
        }
        
        return info;
      });

      const info = transaction();
      res.json({ id: info.lastInsertRowid });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/fish-operations/:id", (req, res) => {
    try {
      db.prepare("DELETE FROM fish_operation WHERE id = ?").run(Number(req.params.id));
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Restore Data
  app.post("/api/restore", (req, res) => {
    const { incomeTypes, expenseTypes, fishTypes, income, expense, fishOperations } = req.body;

    if (!incomeTypes || !expenseTypes || !fishTypes) {
      return res.status(400).json({ error: "Invalid backup file" });
    }

    const transaction = db.transaction(() => {
      // Clear existing data
      db.prepare("DELETE FROM income").run();
      db.prepare("DELETE FROM expense").run();
      db.prepare("DELETE FROM fish_operation").run();
      db.prepare("DELETE FROM income_type").run();
      db.prepare("DELETE FROM expense_type").run();
      db.prepare("DELETE FROM fish_type").run();

      // Restore Types
      const insertIncomeType = db.prepare("INSERT INTO income_type (id, name, unit, is_deleted) VALUES (?, ?, ?, ?)");
      incomeTypes.forEach((item: any) => insertIncomeType.run(item.id, item.name, item.unit, item.is_deleted));

      const insertExpenseType = db.prepare("INSERT INTO expense_type (id, name, is_deleted) VALUES (?, ?, ?)");
      expenseTypes.forEach((item: any) => insertExpenseType.run(item.id, item.name, item.is_deleted));

      const insertFishType = db.prepare("INSERT INTO fish_type (id, name, is_deleted) VALUES (?, ?, ?)");
      fishTypes.forEach((item: any) => insertFishType.run(item.id, item.name, item.is_deleted));
      
      if (income) {
        const insertIncome = db.prepare("INSERT INTO income (id, date, type_id, quantity, unit_price, total_amount, note, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
        income.forEach((item: any) => insertIncome.run(item.id, item.date, item.type_id, item.quantity, item.unit_price, item.total_amount, item.note, item.created_at));
      }

      if (expense) {
        const insertExpense = db.prepare("INSERT INTO expense (id, date, type_id, amount, note, created_at) VALUES (?, ?, ?, ?, ?, ?)");
        expense.forEach((item: any) => insertExpense.run(item.id, item.date, item.type_id, item.amount, item.note, item.created_at));
      }

      if (fishOperations) {
        const insertFishOp = db.prepare("INSERT INTO fish_operation (id, date, fish_type_id, operation_type, quantity, weight, unit_price, total_amount, note, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
        fishOperations.forEach((item: any) => insertFishOp.run(item.id, item.date, item.fish_type_id, item.operation_type, item.quantity, item.weight, item.unit_price, item.total_amount, item.note, item.created_at));
      }
    });

    try {
      transaction();
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Restore failed" });
    }
  });

  // Clear Data
  app.post("/api/clear-data", (req, res) => {
    const transaction = db.transaction(() => {
      db.prepare("DELETE FROM income").run();
      db.prepare("DELETE FROM expense").run();
      db.prepare("DELETE FROM fish_operation").run();
      db.prepare("DELETE FROM income_type").run();
      db.prepare("DELETE FROM expense_type").run();
      db.prepare("DELETE FROM fish_type").run();
    });

    try {
      transaction();
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Clear failed" });
    }
  });

  // Dashboard Stats
  app.get("/api/stats/dashboard", (req, res) => {
    const today = new Date().toISOString().split('T')[0];
    const startOfMonth = today.substring(0, 7) + '-01';

    const todayIncome = db.prepare("SELECT SUM(total_amount) as total FROM income WHERE date = ?").get(today) as { total: number };
    const todayExpense = db.prepare("SELECT SUM(amount) as total FROM expense WHERE date = ?").get(today) as { total: number };
    
    const monthIncome = db.prepare("SELECT SUM(total_amount) as total FROM income WHERE date >= ?").get(startOfMonth) as { total: number };
    const monthExpense = db.prepare("SELECT SUM(amount) as total FROM expense WHERE date >= ?").get(startOfMonth) as { total: number };

    res.json({
      todayIncome: todayIncome.total || 0,
      todayExpense: todayExpense.total || 0,
      todayProfit: (todayIncome.total || 0) - (todayExpense.total || 0),
      monthProfit: (monthIncome.total || 0) - (monthExpense.total || 0)
    });
  });

  // Chart Data
  app.get("/api/stats/chart", (req, res) => {
    // Last 7 days
    const rows = db.prepare(`
      WITH RECURSIVE dates(date) AS (
        VALUES(date('now', '-6 days'))
        UNION ALL
        SELECT date(date, '+1 day')
        FROM dates
        WHERE date < date('now')
      )
      SELECT 
        d.date,
        COALESCE(SUM(i.total_amount), 0) as income,
        COALESCE(SUM(e.amount), 0) as expense
      FROM dates d
      LEFT JOIN income i ON i.date = d.date
      LEFT JOIN expense e ON e.date = d.date
      GROUP BY d.date
    `).all();
    res.json(rows);
  });

  // Vite middleware for development
  const vite = await createViteServer({
    server: { 
      middlewareMode: true,
      hmr: {
        host: 'localhost',
      }
    },
    appType: "spa",
  });
  
  app.use(vite.middlewares);

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(console.error);
