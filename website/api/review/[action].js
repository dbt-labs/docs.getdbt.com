// Preview review layer API: /api/review/<action>
// (session, login, callback, handoff, logout, submit, dev-login).
//
// Returns 404 for everything unless this deployment is a Vercel preview or
// the local override flag is set. See api/_reviewLayer/handlers.js.
const { handle } = require("../_reviewLayer/handlers");

module.exports = (req, res) => handle(req, res);
