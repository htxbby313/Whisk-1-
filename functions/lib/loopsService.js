"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.splitDisplayName = splitDisplayName;
exports.getConfiguredMailingLists = getConfiguredMailingLists;
exports.upsertLoopsContact = upsertLoopsContact;
exports.sendLoopsEvent = sendLoopsEvent;
exports.sendLoopsTransactional = sendLoopsTransactional;
const firebase_functions_1 = require("firebase-functions");
const emailService_1 = require("./emailService");
const LOOPS_API_BASE = 'https://app.loops.so/api/v1';
function splitDisplayName(displayName) {
    if (typeof displayName !== 'string')
        return {};
    const cleaned = displayName.trim();
    if (!cleaned)
        return {};
    const parts = cleaned.split(/\s+/);
    return {
        firstName: parts[0],
        lastName: parts.length > 1 ? parts.slice(1).join(' ') : undefined,
    };
}
function getConfiguredMailingLists(marketingOptIn) {
    const listIds = [
        process.env.LOOPS_LIST_PRODUCT_UPDATES_ID,
        process.env.LOOPS_LIST_FIELD_GUIDE_ID,
    ]
        .map((id) => (typeof id === 'string' ? id.trim() : ''))
        .filter(Boolean);
    if (listIds.length === 0)
        return undefined;
    const lists = {};
    for (const id of listIds) {
        lists[id] = marketingOptIn;
    }
    return lists;
}
async function callLoopsApi(method, path, payload, idempotencyKey) {
    const apiKey = process.env.LOOPS_API_KEY?.trim();
    if (!apiKey) {
        return { ok: false, skippedReason: 'LOOPS_API_KEY_NOT_CONFIGURED' };
    }
    const headers = {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
    };
    if (idempotencyKey) {
        headers['Idempotency-Key'] = idempotencyKey.slice(0, 100);
    }
    try {
        const response = await fetch(`${LOOPS_API_BASE}${path}`, {
            method,
            headers,
            body: JSON.stringify(payload),
            signal: AbortSignal.timeout(5000),
        });
        if (!response.ok) {
            firebase_functions_1.logger.warn('Loops API request returned non-OK status', {
                method,
                path,
                status: response.status,
            });
            return { ok: false, status: response.status };
        }
        return { ok: true, status: response.status };
    }
    catch (err) {
        firebase_functions_1.logger.warn('Loops API request failed', { method, path, err });
        return { ok: false, skippedReason: 'NETWORK_ERROR' };
    }
}
async function upsertLoopsContact(params) {
    if (!(0, emailService_1.isRealDeliverableEmail)(params.email)) {
        return { ok: false, skippedReason: 'NON_DELIVERABLE_EMAIL' };
    }
    const payload = {
        email: params.email.trim().toLowerCase(),
        ...(params.userId ? { userId: params.userId } : {}),
        ...(params.firstName ? { firstName: params.firstName } : {}),
        ...(params.lastName ? { lastName: params.lastName } : {}),
        ...(typeof params.subscribed === 'boolean' ? { subscribed: params.subscribed } : {}),
        ...(params.userGroup ? { userGroup: params.userGroup } : {}),
        ...(params.source ? { source: params.source } : {}),
        ...(params.mailingLists ? { mailingLists: params.mailingLists } : {}),
        ...(params.properties || {}),
    };
    return callLoopsApi('PUT', '/contacts/update', payload);
}
async function sendLoopsEvent(params) {
    if (!(0, emailService_1.isRealDeliverableEmail)(params.email)) {
        return { ok: false, skippedReason: 'NON_DELIVERABLE_EMAIL' };
    }
    const payload = {
        email: params.email.trim().toLowerCase(),
        eventName: params.eventName,
        ...(params.userId ? { userId: params.userId } : {}),
        ...(params.eventProperties ? { eventProperties: params.eventProperties } : {}),
        ...(params.mailingLists ? { mailingLists: params.mailingLists } : {}),
        ...(params.contactProperties || {}),
    };
    return callLoopsApi('POST', '/events/send', payload, params.idempotencyKey);
}
async function sendLoopsTransactional(params) {
    if (!(0, emailService_1.isRealDeliverableEmail)(params.email)) {
        return { ok: false, skippedReason: 'NON_DELIVERABLE_EMAIL' };
    }
    if (!params.transactionalId.trim()) {
        return { ok: false, skippedReason: 'TRANSACTIONAL_ID_MISSING' };
    }
    const payload = {
        email: params.email.trim().toLowerCase(),
        transactionalId: params.transactionalId.trim(),
        ...(typeof params.addToAudience === 'boolean' ? { addToAudience: params.addToAudience } : {}),
        ...(params.dataVariables ? { dataVariables: params.dataVariables } : {}),
    };
    return callLoopsApi('POST', '/transactional', payload, params.idempotencyKey);
}
//# sourceMappingURL=loopsService.js.map