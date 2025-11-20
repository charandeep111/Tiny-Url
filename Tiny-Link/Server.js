import "dotenv/config";
const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


// serve static files
app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());


// basic health check (PDF wants uptime)
app.get('/healthz', (req, res) => {
res.json({
ok: true,
time: new Date().toISOString(),
uptime: process.uptime()
});
});


// homepage
app.get('/', (req, res) => {
res.sendFile(path.join(__dirname, 'public', 'index.html'));
});


// stats page
app.get('/code/:code', (req, res) => {
res.sendFile(path.join(__dirname, 'public', 'stats.html'));
});


// API
app.use('/api/links', linksRouter);


// redirect handler (keep last)
app.get('/:code', async (req, res) => {
const { code } = req.params;


try {
const result = await query('SELECT * FROM links WHERE code = $1', [code]);
if (!result.rows.length) return res.status(404).send('Link not found');


const link = result.rows[0];


// update clicks
await query('UPDATE links SET clicks = clicks + 1, last_clicked = NOW() WHERE code = $1', [code]);


// insert analytics but don't break redirect if failed
try {
await query(
`INSERT INTO clicks (link_id, referrer, user_agent, ip_addr)
VALUES ($1, $2, $3, $4)`,
[link.id, req.get('referer') || null, req.get('user-agent') || null, req.ip || null]
);
} catch (e) {
console.log("analytics error (ignored)", e);
}


return res.redirect(link.url);
} catch (err) {
console.log("redirect error", err);
return res.status(500).send("Server error");
}
});


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));