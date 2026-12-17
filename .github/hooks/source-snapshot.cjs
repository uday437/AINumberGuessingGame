const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

function captureSnapshot(projectRoot) {
    const snapshot = {};
    const sourceDir = path.join(projectRoot, 'src');

    function scanDirectory(directory) {
        const entries = fs.readdirSync(directory, {
            withFileTypes: true
        });

        for (const entry of entries) {
            const fullPath = path.join(directory, entry.name);

            if (entry.isDirectory()) {
                scanDirectory(fullPath);
            } else if (entry.isFile()) {
                const relativePath = path
                    .relative(projectRoot, fullPath)
                    .replace(/\\/g, '/');

                const content = fs.readFileSync(fullPath);

                const hash = crypto
                    .createHash('sha256')
                    .update(content)
                    .digest('hex');

                snapshot[relativePath] = hash;
            }
        }
    }

    if (fs.existsSync(sourceDir)) {
        scanDirectory(sourceDir);
    }

    return snapshot;
}

module.exports = {
    captureSnapshot,
    compareSnapshots
};

function compareSnapshots(before, after) {
    const changes = {
        added: [],
        modified: [],
        deleted: []
    };

    for (const file of Object.keys(after)) {
        if (!Object.hasOwn(before, file)) {
            changes.added.push(file);
        } else if (before[file] !== after[file]) {
            changes.modified.push(file);
        }
    }

    for (const file of Object.keys(before)) {
        if (!Object.hasOwn(after, file)) {
            changes.deleted.push(file);
        }
    }

    return changes;
}