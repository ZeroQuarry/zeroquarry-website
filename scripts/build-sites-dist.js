const fs = require("fs");
const path = require("path");
const { root, stage } = require("./site-files");

const dist = path.join(root, "dist");
const client = path.join(dist, "client");
const server = path.join(dist, "server");

// The page list is shared with the Netlify stage (scripts/site-files.js), so
// the two deployments cannot drift apart: this one used to omit connect/,
// partners/ and connect.js, which 404'd pages linked from every footer.
fs.rmSync(dist, { recursive: true, force: true });
const { files, directories } = stage(client);
fs.mkdirSync(server, { recursive: true });
fs.copyFileSync(path.join(__dirname, "sites-worker.js"), path.join(server, "index.js"));

console.log(`Built Sites package with ${files} root files and ${directories} route/asset directories.`);
