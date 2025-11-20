import express from 'express';
router.get('/', async (req, res) => {
try {
const result = await query('SELECT * FROM links ORDER BY created_at DESC LIMIT 100');
const base = process.env.BASE_URL || `${req.protocol}://${req.get('host')}`;


const formatted = result.rows.map(r => ({
id: r.id,
code: r.code,
url: r.url,
shortUrl: `${base}/${r.code}`,
createdAt: r.created_at,
clicks: r.clicks,
lastClicked: r.last_clicked
}));


res.json(formatted);
} catch (e) {
console.log("list err", e);
res.status(500).json({ error: 'Server error' });
}
});


// get single
router.get('/:code', async (req, res) => {
const { code } = req.params;
try {
const q = await query('SELECT * FROM links WHERE code = $1', [code]);
if (!q.rows.length) return res.status(404).json({ error: "Not found" });


const row = q.rows[0];
const base = process.env.BASE_URL || `${req.protocol}://${req.get('host')}`;


res.json({
id: row.id,
code: row.code,
url: row.url,
shortUrl: `${base}/${row.code}`,
createdAt: row.created_at,
clicks: row.clicks,
lastClicked: row.last_clicked,
});
} catch (e) {
console.log("single err", e);
res.status(500).json({ error: 'Server error' });
}
});


// delete
router.delete('/:code', async (req, res) => {
const { code } = req.params;
try {
const deleted = await query('DELETE FROM links WHERE code = $1 RETURNING id', [code]);
if (!deleted.rowCount) return res.status(404).json({ error: "Not found" });
res.json({ message: 'Deleted' });
} catch (e) {
console.log("delete err", e);
res.status(500).json({ error: 'Server error' });
}
});


export default router;