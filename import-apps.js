const fs = require('fs-extra');
const path = require('path');

const apps = [
    { name: 'stash', src: '../stash', entry: 'server.js' },
    { name: 'checkmate', src: '../checkmate', entry: 'server.js' }
];

async function importApps() {
    for (const app of apps) {
        console.log(`Processing ${app.name}...`);
        const dest = path.join(__dirname, 'apps', app.name);

        // 1. Copy directory
        try {
            await fs.emptyDir(dest);
            await fs.copy(app.src, dest, {
                filter: (src) => !src.includes('node_modules') && !src.includes('.git')
            });
            console.log(`  Copied to ${dest}`);
        } catch (err) {
            console.error(`  Error copying ${app.name}:`, err);
            continue;
        }

        // 2. Patch entry file
        const entryPath = path.join(dest, app.entry);
        try {
            let content = await fs.readFile(entryPath, 'utf8');

            // Disable listen
            // Look for app.listen(PORT, ...) or similar and comment it out
            // We'll use a regex that captures the whole statement
            const listenRegex = /app\.listen\s*\(([^)]+)\)/g;
            if (listenRegex.test(content)) {
                content = content.replace(listenRegex, '// app.listen($1)');
                console.log(`  Disabled app.listen in ${app.entry}`);
            } else {
                console.warn(`  Warning: app.listen not found or already commented in ${app.entry}`);
            }

            // Fix static paths
            // Replace app.use(express.static('public')) 
            // with app.use(express.static(path.join(__dirname, 'public')))
            const staticRegex = /app\.use\s*\(\s*express\.static\s*\(\s*['"]public['"]\s*\)\s*\)/g;
             if (staticRegex.test(content)) {
                content = content.replace(staticRegex, "app.use(express.static(path.join(__dirname, 'public')))");
                console.log(`  Fixed static paths in ${app.entry}`);
            }

             // Ensure 'path' module is required if we injected it and it wasn't there
             if (content.includes('path.join') && !content.includes("require('path')") && !content.includes('require("path")')) {
                 content = "const path = require('path');\n" + content;
             }

            // Export app
            if (!content.includes('module.exports = app')) {
                content += '\n\nmodule.exports = app;\n';
                console.log(`  Exported app in ${app.entry}`);
            }

            await fs.writeFile(entryPath, content);

        } catch (err) {
            console.error(`  Error patching ${app.name}:`, err);
        }
    }
    console.log('Import complete.');
}

importApps();
