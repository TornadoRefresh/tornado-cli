const { exec } = require("@yao-pkg/pkg");
const fs = require("fs");
const crypto = require('crypto');
const removeNPMAbsolutePaths = require('removeNPMAbsolutePaths');

async function main(){
    // Remove absolute paths from log files and package.json`s in node_modules to ensure reproducible build
    await removeNPMAbsolutePaths(".", { force: true, fields: ["_where", "_args", "man"] });
    await exec(['.', '--target', 'node24-win-x64', '--no-bytecode', '--public-packages', '*', '--public', '--compress', 'Brotli']);
    fs.createReadStream('./tornado-cli.exe').
    pipe(crypto.createHash('sha1').setEncoding('hex')).
    on('finish', function () {
        console.log(this.read());
    })
}

main();