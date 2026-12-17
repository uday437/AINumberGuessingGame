const fs = require('node:fs');
const path = require('node:path');

const {
    captureSnapshot,
    compareSnapshots
} = require('./source-snapshot.cjs');

const {
    loadSnapshot,
    deleteSnapshot
} = require('./snapshot-storage.cjs');

const event = JSON.parse(fs.readFileSync(0, 'utf8'));

if (typeof event.toolName !== 'string') {
    throw new Error('Expected a toolName in the event.');
}

const projectRoot = path.resolve(__dirname, '../..');

const before = loadSnapshot(
    event.sessionId,
    event.toolCallId
);

const logEntry = {
    timestamp: new Date().toISOString(),
    sessionId: event.sessionId,
    toolCallId: event.toolCallId,
    toolName: event.toolName,
    event: 'postToolUse',
    snapshotFound: before !== null
};

if (before !== null) {

    const after = captureSnapshot(projectRoot);

    const changes = compareSnapshots(before, after);

    const hasChanges =
        changes.added.length > 0 ||
        changes.modified.length > 0 ||
        changes.deleted.length > 0;

    logEntry.sourceCodeChanged = hasChanges;
    logEntry.changes = changes;

    deleteSnapshot(
        event.sessionId,
        event.toolCallId
    );

} else {
    logEntry.warning = 'Before-execution snapshot not found.';
}

const logFile = path.join(__dirname, 'post-tool-use.log');

fs.appendFileSync(
    logFile,
    JSON.stringify(logEntry) + '\n'
);

const hookResponse = {};

if (
    logEntry.snapshotFound === true &&
    logEntry.sourceCodeChanged === true &&
    event.toolName === 'apply_patch'
) {
    hookResponse.additionalContext = [
        'DOCUMENTATION_SYNC_REQUIRED',
        'Source-code changes have been detected.',
        'You must delegate this documentation analysis to a separate subagent.',
        'Use the task tool to invoke the documentation-sync custom agent.',
        'Do not perform the documentation analysis yourself.',
        'Loading the documentation-sync skill directly is not a substitute for subagent delegation.',
        'Wait for the documentation-sync subagent to return its analysis before reporting the outcome.',
        'Include the documentation-sync subagent findings in your final response.',
        'Explicitly report the synchronization status returned by the subagent.',
        'Report impacted documentation, proposed updates, and unresolved issues.',
        'If the subagent returns AWAITING_APPROVAL, present its proposed changes and request explicit human approval.',
        'Do not approve documentation changes on behalf of the user.',
        'Do not claim synchronization succeeded if the subagent invocation fails.',
        'Pass the exact hook log path, session ID, tool call ID, and detected changes to the documentation-sync subagent.',
        'Require the subagent to validate the specific hook event before performing documentation analysis.',
        'Do not omit, replace, or fabricate hook evidence.',
        'If the subagent cannot validate the hook event, report SYNC_BLOCKED.',
        'Use the following hook evidence:',
        'Hook log: .github/hooks/post-tool-use.log',
        `Session ID: ${event.sessionId}`,
        `Tool call ID: ${event.toolCallId}`,
        `Detected changes: ${JSON.stringify(logEntry.changes)}`,
        'Analyze documentation impact and report findings.',
        'Do not modify documentation without explicit human approval.'
    ].join('\n');
}

process.stdout.write(JSON.stringify(hookResponse));