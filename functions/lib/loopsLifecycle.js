"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.USER_SIGNED_UP_EVENT = exports.LOOPS_HOME_URL = void 0;
exports.isLoopsConfigured = isLoopsConfigured;
exports.shouldSendLegacyWelcomeEmail = shouldSendLegacyWelcomeEmail;
exports.mapPassportPlanToLoopsTier = mapPassportPlanToLoopsTier;
exports.previewUrlForDestination = previewUrlForDestination;
exports.sanitizeSignupPreviewUrl = sanitizeSignupPreviewUrl;
exports.sanitizeSignupTripContext = sanitizeSignupTripContext;
exports.tripContextFromUserProfile = tripContextFromUserProfile;
exports.notifyLoopsUserSignedUp = notifyLoopsUserSignedUp;
const emailService_1 = require("./emailService");
const loopsService_1 = require("./loopsService");
exports.LOOPS_HOME_URL = 'https://whisk.travel/';
exports.USER_SIGNED_UP_EVENT = 'user_signed_up';
const SAMPLE_PREVIEW_CITIES = new Set(['sydney', 'rome', 'tokyo']);
const MAX_DESTINATION = 120;
const MAX_TRIP_LENGTH = 40;
const MAX_PREVIEW_URL = 300;
function isLoopsConfigured(apiKey = process.env.LOOPS_API_KEY) {
    return Boolean(typeof apiKey === 'string' && apiKey.trim());
}
function shouldSendLegacyWelcomeEmail(apiKey = process.env.LOOPS_API_KEY) {
    return !isLoopsConfigured(apiKey);
}
function mapPassportPlanToLoopsTier(plan) {
    if (typeof plan !== 'string')
        return null;
    const normalized = plan.trim().toLowerCase().replace(/[\s-]+/g, '_');
    if (normalized === 'single' || normalized === 'single_trip' || normalized === 'singletrip') {
        return 'single_trip';
    }
    if (normalized === 'monthly' || normalized === 'explorer')
        return 'explorer';
    if (normalized === 'annual' || normalized === 'cartographer' || normalized === 'yearly') {
        return 'cartographer';
    }
    if (normalized === 'lifetime')
        return 'lifetime';
    return null;
}
function cleanText(value, max) {
    if (typeof value !== 'string')
        return '';
    return value.replace(/\s+/g, ' ').trim().slice(0, max);
}
function previewUrlForDestination(destination) {
    const city = cleanText(destination, MAX_DESTINATION).split(',')[0]?.trim().toLowerCase() || '';
    if (SAMPLE_PREVIEW_CITIES.has(city)) {
        return `https://whisk.travel/preview/${city}`;
    }
    if (city) {
        return `https://whisk.travel/?destination=${encodeURIComponent(cleanText(destination, MAX_DESTINATION))}`;
    }
    return exports.LOOPS_HOME_URL;
}
function sanitizeSignupPreviewUrl(raw, fallback = exports.LOOPS_HOME_URL) {
    const value = cleanText(raw, MAX_PREVIEW_URL);
    if (!value)
        return fallback;
    try {
        const parsed = new URL(value, 'https://whisk.travel');
        if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:')
            return fallback;
        if (parsed.hostname !== 'whisk.travel' &&
            parsed.hostname !== 'www.whisk.travel' &&
            parsed.hostname !== 'localhost') {
            return fallback;
        }
        parsed.hash = '';
        return parsed.toString();
    }
    catch {
        if (value.startsWith('/') && !value.startsWith('//')) {
            return `https://whisk.travel${value.slice(0, 180)}`;
        }
        return fallback;
    }
}
function sanitizeSignupTripContext(input) {
    const payload = input && typeof input === 'object' ? input : {};
    const destination = cleanText(payload.destination ?? payload.draftDestination, MAX_DESTINATION);
    const tripLength = cleanText(payload.tripLength ?? payload.draftTripLength ?? payload.duration, MAX_TRIP_LENGTH);
    const previewRaw = payload.previewUrl ?? payload.draftPreviewUrl;
    const previewUrl = destination || previewRaw
        ? sanitizeSignupPreviewUrl(previewRaw, previewUrlForDestination(destination))
        : undefined;
    return {
        ...(destination ? { destination } : {}),
        ...(tripLength ? { tripLength } : {}),
        ...(previewUrl ? { previewUrl } : {}),
    };
}
function tripContextFromUserProfile(data) {
    if (!data)
        return {};
    return sanitizeSignupTripContext({
        destination: data.draftDestination,
        tripLength: data.draftTripLength,
        previewUrl: data.draftPreviewUrl,
    });
}
async function settleLoopsCall(promise) {
    try {
        return await promise;
    }
    catch {
        return { ok: false, skippedReason: 'NETWORK_ERROR' };
    }
}
async function notifyLoopsUserSignedUp(params) {
    if (!isLoopsConfigured()) {
        return { ok: false, skippedReason: 'LOOPS_API_KEY_NOT_CONFIGURED' };
    }
    if (!(0, emailService_1.isRealDeliverableEmail)(params.email)) {
        return { ok: false, skippedReason: 'NON_DELIVERABLE_EMAIL' };
    }
    const paidTier = mapPassportPlanToLoopsTier(params.membershipTier);
    const { firstName, lastName } = (0, loopsService_1.splitDisplayName)(params.displayName);
    const trip = sanitizeSignupTripContext(params.trip || {});
    const planTier = paidTier || 'free';
    const isPaid = Boolean(paidTier);
    const contactProperties = {
        ...(firstName ? { firstName } : {}),
        ...(lastName ? { lastName } : {}),
        subscribed: params.marketingOptIn,
        marketingOptIn: params.marketingOptIn,
        planTier,
        isPaid,
        previewUrl: trip.previewUrl || exports.LOOPS_HOME_URL,
        ...(trip.destination ? { destination: trip.destination } : {}),
        ...(trip.tripLength ? { tripLength: trip.tripLength } : {}),
        userGroup: params.membershipTier || 'Wanderer',
        source: 'whisk-firebase',
    };
    const contact = await settleLoopsCall((0, loopsService_1.upsertLoopsContact)({
        email: params.email,
        userId: params.userId,
        firstName,
        lastName,
        subscribed: params.marketingOptIn,
        userGroup: params.membershipTier || 'Wanderer',
        source: 'whisk-firebase',
        mailingLists: params.mailingLists,
        properties: contactProperties,
    }));
    const event = await settleLoopsCall((0, loopsService_1.sendLoopsEvent)({
        email: params.email,
        userId: params.userId,
        eventName: exports.USER_SIGNED_UP_EVENT,
        eventProperties: {
            marketingOptIn: params.marketingOptIn,
            tier: params.membershipTier || 'Wanderer',
            ...(trip.destination ? { destination: trip.destination } : {}),
            ...(trip.tripLength ? { tripLength: trip.tripLength } : {}),
            previewUrl: trip.previewUrl || exports.LOOPS_HOME_URL,
        },
        contactProperties,
        mailingLists: params.mailingLists,
        idempotencyKey: `signup-${params.userId}`,
    }));
    return { ok: Boolean(contact.ok || event.ok) };
}
//# sourceMappingURL=loopsLifecycle.js.map