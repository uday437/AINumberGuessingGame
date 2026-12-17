const fs = require('node:fs');
const path = require('node:path');

const { captureSnapshot } = require('./source-snapshot.cjs');
const { saveSnapshot } = require('./snapshot-storage.cjs');

const event = JSON.parse(fs.readFileSync(0, 'utf8'));

if (typeof event.toolName !== 'string') {
    throw new Error('Expected a Copilot preToolUse event with toolName.');
}

const projectRoot = path.resolve(__dirname, '../..');

const snapshot = captureSnapshot(projectRoot);

saveSnapshot(
    event.sessionId,
    event.toolCallId,
    snapshot
);

const logFile = path.join(__dirname, 'tool-use.log');

const logEntry = {
    timestamp: new Date().toISOString(),
    sessionId: event.sessionId,
    toolCallId: event.toolCallId,
    toolName: event.toolName,
    event: 'preToolUse',
    snapshotCaptured: true,
    sourceFileCount: Object.keys(snapshot).length
};

fs.appendFileSync(logFile, JSON.stringify(logEntry) + '\n');

process.stdout.write('{}');