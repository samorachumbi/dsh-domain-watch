/**
 * The agent tools. Four, all thin: every decision lives in `service.ts`.
 *
 * `domain_check` is the one that matters. Its `claimed` parameter is what makes it more than a
 * lookup — it is the vendor's assertion, and the answer names the disagreement with the registry
 * instead of averaging the two into a comfortable middle.
 *
 * @module dsh-domain-watch/tools
 */
import type { Context } from '@deepseek-ai/cordis';
import type { DomainWatchService } from './service.ts';
export declare const checkOutputSchema: {
    readonly type: "object";
    readonly additionalProperties: false;
    readonly properties: {
        readonly domain: {
            readonly type: "string";
            readonly required: true;
        };
        readonly registered: {
            readonly type: "boolean";
            readonly required: true;
        };
        readonly registrar: {
            readonly type: "string";
            readonly required: true;
        };
        readonly createdAt: {
            readonly type: "string";
            readonly required: true;
        };
        readonly expiresAt: {
            readonly type: "string";
            readonly required: true;
        };
        readonly daysRemaining: {
            readonly required: true;
            readonly oneOf: readonly [{
                readonly type: "integer";
            }, {
                readonly type: "null";
            }];
        };
        readonly daysUntilSuspended: {
            readonly required: true;
            readonly oneOf: readonly [{
                readonly type: "integer";
            }, {
                readonly type: "null";
            }];
        };
        readonly daysUntilDeletable: {
            readonly required: true;
            readonly oneOf: readonly [{
                readonly type: "integer";
            }, {
                readonly type: "null";
            }];
        };
        readonly phase: {
            readonly type: "string";
            readonly required: true;
        };
        readonly transferLocked: {
            readonly type: "boolean";
            readonly required: true;
        };
        readonly nameservers: {
            readonly type: "array";
            readonly required: true;
            readonly items: {
                readonly type: "string";
            };
        };
        readonly statuses: {
            readonly type: "array";
            readonly required: true;
            readonly items: {
                readonly type: "string";
            };
        };
        readonly verdict: {
            readonly type: "string";
            readonly required: true;
        };
        readonly headline: {
            readonly type: "string";
            readonly required: true;
        };
        readonly alarming: {
            readonly type: "boolean";
            readonly required: true;
        };
        readonly error: {
            readonly type: "string";
            readonly required: true;
        };
        readonly checkedAt: {
            readonly type: "string";
            readonly required: true;
        };
    };
};
export interface ToolDeps {
    service: DomainWatchService;
}
export declare function buildTools({ service }: ToolDeps): import("@deepseek-ai/dsh-tools").ToolDefinition[];
/** Optional-dependency style: a profile with no tool registry gets no tools, not a failed boot. */
export declare function registerTools(ctx: Context, deps: ToolDeps): void;
