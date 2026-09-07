import { Router } from "express";
import { pool } from "../db/pool";

const router = Router();

router.post("/", async (req, res) => {
  const { asset_tag, name, category, location, install_date } = req.body;
  const result = await pool.query(
    `INSERT INTO assets (asset_tag, name, category, location, install_date)
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [asset_tag, name, category, location, install_date]
  );
  res.status(201).json(result.rows[0]);
});

// Search and filter: by category, status, or free-text name/tag search
router.get("/", async (req, res) => {
  const { category, status, search } = req.query;
  const conditions: string[] = [];
  const values: any[] = [];

  if (category) {
    values.push(category);
    conditions.push(`category = $${values.length}`);
  }
  if (status) {
    values.push(status);
    conditions.push(`status = $${values.length}`);
  }
  if (search) {
    values.push(`%${search}%`);
    conditions.push(`(name ILIKE $${values.length} OR asset_tag ILIKE $${values.length})`);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const result = await pool.query(`SELECT * FROM assets ${whereClause} ORDER BY name`, values);
  res.json(result.rows);
});

router.patch("/:id/status", async (req, res) => {
  const { status } = req.body;
  const result = await pool.query("UPDATE assets SET status = $1 WHERE id = $2 RETURNING *", [status, req.params.id]);
  if (!result.rows[0]) return res.status(404).json({ error: "Asset not found" });
  res.json(result.rows[0]);
});

export default router;
