// Stage the public site into dist/site (or the directory given as the first
// argument). Netlify publishes dist/site; see scripts/site-files.js.
const path = require("path");
const { root, stage } = require("./site-files");

const outDir = path.resolve(root, process.argv[2] || path.join("dist", "site"));
const { files, directories } = stage(outDir);
console.log(`Staged ${path.relative(root, outDir)} with ${files} root files and ${directories} directories.`);
