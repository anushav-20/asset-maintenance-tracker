import { Router } from "express";
import { pool } from "../db/pool";
import { rankMaintenanceWorklist, AssetMaintenanceInput } from "../services/priorityEngine";

const router = Router();

router.post("/", async (req, res) => {
  const { asset_id, reported_by, assigned_to, issue_description, request_type, due_date } = req.body;
  const result = await pool.query(
    `INSERT INTO maintenance_requests (asset_id, reported_by, assigned_to, issue_description, request_type, due_date)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [asset_id, reported_by, assigned_to, issue_description, request_type, due_date]
  );

  if (request_type === "breakdown") {
    await pool.query("UPDATE assets SET status = 'breakdown' WHERE id = $1", [asset_id]);
  }

  res.status(201).json(result.rows[0]);
});

router.patch("/:id/status", async (req, res) => {
  const { status } = req.body;
  const completedAt = status === "completed" ? "NOW()" : "NULL";

  const result = await pool.query(
    `UPDATE maintenance_requests SET status = $1, completed_at = ${completedAt} WHERE id = $2 RETURNING *`,
    [status, req.params.id]
  );
  const request = result.rows[0];
  if (!request) return res.status(404).json({ error: "Request not found" });

  if (status === "completed") {
    await pool.query("UPDATE assets SET status = 'operational' WHERE id = $1", [request.asset_id]);
  }

  res.json(request);
});

// The core dashboard feature: a single ranked worklist across all assets,
// combining breakdown frequency, overdue scheduled service, and current
// status into one priority score per asset
router.get("/priority-worklist", async (_req, res) => {
  const assetsResult = await pool.query("SELECT * FROM assets WHERE status != 'retired'");

  const inputs: AssetMaintenanceInput[] = await Promise.all(
    assetsResult.rows.map(async (asset) => {
      const breakdownCountResult = await pool.query(
        `SELECT COUNT(*) FROM maintenance_requests
         WHERE asset_id = $1 AND request_type = 'breakdown' AND created_at > NOW() - INTERVAL '90 days'`,
        [asset.id]
      );
      const nextScheduledResult = await pool.query(
        `SELECT due_date FROM maintenance_requests
         WHERE asset_id = $1 AND request_type = 'scheduled' AND status != 'completed'
         ORDER BY due_date ASC LIMIT 1`,
        [asset.id]
      );

      return {
        asset_id: asset.id,
        asset_name: asset.name,
        status: asset.status,
        breakdown_count_last_90_days: parseInt(breakdownCountResult.rows[0].count, 10),
        scheduled_due_date: nextScheduledResult.rows[0]?.due_date ?? null,
      };
    })
  );

  const worklist = rankMaintenanceWorklist(inputs);
  res.json(worklist);
});

router.get("/asset/:assetId/history", async (req, res) => {
  const result = await pool.query(
    `SELECT s.*, u.name AS performed_by_name FROM service_records s
     LEFT JOIN users u ON u.id = s.performed_by
     WHERE s.asset_id = $1 ORDER BY s.service_date DESC`,
    [req.params.assetId]
  );
  res.json(result.rows);
});

export default router;
