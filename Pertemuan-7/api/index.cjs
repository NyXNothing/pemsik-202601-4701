const jsonServer = require("json-server");
const path = require("path");
const fs = require("fs");

const server = jsonServer.create();
const dbPath = path.join(process.cwd(), "db.json");
const data = JSON.parse(fs.readFileSync(dbPath, "utf-8"));
const router = jsonServer.router(data);
const middlewares = jsonServer.defaults();

server.use(middlewares);
server.use(
  jsonServer.rewriter({
    "/api/*": "/$1",
  })
);
server.use(router);

module.exports = server;
