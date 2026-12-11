// Lets the React app check that the server is up.
function check(req, res) {
  res.json({ ok: true });
}

module.exports = { check };
