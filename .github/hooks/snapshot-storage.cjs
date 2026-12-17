const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const runtimeDir = path.join(__dirname, '..', 'hook-runtime');

function getSnapshotPath(sessionId, toolCallId) {
    if (!sessionId || !toolCallId) {
        throw new Error('Missing sessionId or toolCallId.');
    }

    const key = crypto
        .createHash('sha256')
        .update(JSON.stringify([sessionId, toolCallId]))
        .digest('hex');

    return path.join(runtimeDir, `${key}.json`);
}

function saveSnapshot(sessionId, toolCallId, snapshot) {
    fs.mkdirSync(runtimeDir, { recursive: true });

    const filePath = getSnapshotPath(sessionId, toolCallId);

    fs.writeFileSync(
        filePath,
        JSON.stringify(snapshot, null, 2),
        'utf8'
    );
}

function loadSnapshot(sessionId, toolCallId) {
    const filePath = getSnapshotPath(sessionId, toolCallId);

    if (!fs.existsSync(filePath)) {
        return null;
    }

    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function deleteSnapshot(sessionId, toolCallId) {
    const filePath = getSnapshotPath(sessionId, toolCallId);

    fs.rmSync(filePath, { force: true });
}

module.exports = {
    saveSnapshot,
    loadSnapshot,
    deleteSnapshot
};