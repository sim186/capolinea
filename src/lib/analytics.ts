import { writable } from 'svelte/store';
import type { PostHog } from 'posthog-js';

const browser = typeof window !== 'undefined';
const { VITE_POSTHOG_PROJECT_TOKEN: token, VITE_POSTHOG_HOST: host } = import.meta.env;
export const analyticsConfigured = !!token?.startsWith('phc_') &&
	(host === 'https://eu.i.posthog.com' || host === 'https://us.i.posthog.com');
const consentKey = 'capolinea-analytics-consent';
const consent = writable(false);
export const analyticsConsent = { subscribe: consent.subscribe };

const sources = ['reddit_bologna', 'reddit_firenze', 'reddit', 'facebook', 'telegram', 'sim1', 'github'];
const cityIds = ['napoli', 'roma', 'torino', 'milano', 'firenze', 'bologna'];
const statuses = ['available', 'empty', 'expired'];
type AnalyticsEvent =
	| { name: 'capolinea_opened' }
	| { name: 'city_selected'; city: string }
	| { name: 'departure_board_opened'; city: string; status: 'available' | 'empty' | 'expired' };

let enabled = false;
let source = 'direct';
let client: Promise<PostHog | undefined> | undefined;
let visitSent = false;

function entrySource(url: URL, referrer: string) {
	if (['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) return 'internal_test';
	const tagged = url.searchParams.get('utm_source')?.toLowerCase();
	if (tagged && sources.includes(tagged)) return tagged;
	if (!referrer) return 'direct';
	let domain: string;
	try { domain = new URL(referrer).hostname; } catch { return 'other'; }
	if (domain === url.hostname) return 'direct';
	for (const [site, label] of [['reddit.com', 'reddit'], ['facebook.com', 'facebook'], ['t.me', 'telegram'], ['sim1.org', 'sim1'], ['github.com', 'github']]) {
		if (domain === site || domain.endsWith(`.${site}`)) return label;
	}
	return 'other';
}

export function initAnalytics() {
	if (!browser || !analyticsConfigured) return;
	source = entrySource(new URL(location.href), document.referrer);
	try {
		if (localStorage.getItem(consentKey) === 'yes') setAnalyticsConsent(true);
	} catch { /* Il sito funziona anche se il browser blocca lo storage. */ }
}

export function setAnalyticsConsent(allow: boolean) {
	if (!browser || !analyticsConfigured) return;
	enabled = allow;
	consent.set(allow);
	try {
		if (allow) localStorage.setItem(consentKey, 'yes');
		else localStorage.removeItem(consentKey);
	} catch { /* Usa la scelta solo per la visita corrente. */ }
	if (allow) track({ name: 'capolinea_opened' });
}

function getClient() {
	return client ??= import('posthog-js').then(({ default: posthog }) => {
		if (!enabled || !token) return;
		return posthog.init(token, {
			api_host: host,
			defaults: '2026-01-30',
			autocapture: false,
			capture_pageview: false,
			capture_pageleave: false,
			capture_exceptions: false,
			disable_session_recording: true,
			enable_heatmaps: false,
			capture_performance: false,
			disable_surveys: true,
			disable_web_experiments: true,
			disable_external_dependency_loading: true,
			advanced_disable_flags: true,
			advanced_disable_toolbar_metrics: true,
			person_profiles: 'never',
			persistence: 'memory',
			save_referrer: false,
			request_batching: false,
			opt_out_useragent_filter: source === 'internal_test',
			before_send: (event) => {
				if (!enabled || !event) return null;
				const properties: Record<string, unknown> = {
					token: event.properties.token,
					distinct_id: event.properties.distinct_id,
					$process_person_profile: false,
					$geoip_disable: true,
					source
				};
				if (event.event === 'city_selected' || event.event === 'departure_board_opened') {
					if (!cityIds.includes(event.properties.city)) return null;
					properties.city = event.properties.city;
				}
				if (event.event === 'departure_board_opened') {
					if (!statuses.includes(event.properties.status)) return null;
					properties.status = event.properties.status;
				}
				if (!['capolinea_opened', 'city_selected', 'departure_board_opened'].includes(event.event)) return null;
				return { ...event, properties };
			}
		});
	}).then((posthog) => {
		if (!posthog) client = undefined;
		return posthog;
	}).catch(() => {
		client = undefined;
		return undefined;
	});
}

export function track({ name, ...properties }: AnalyticsEvent) {
	if (!browser || !enabled) return;
	void getClient().then((posthog) => {
		if (!enabled || !posthog) return;
		if (name === 'capolinea_opened') {
			if (visitSent) return;
			visitSent = true;
		}
		posthog.capture(name, properties);
	}).catch(() => { /* Le statistiche non devono interrompere l'uso del sito. */ });
}
