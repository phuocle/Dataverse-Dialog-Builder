import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import * as Crm from '../src/crm';
import * as GUID from '../src/guid';

describe('CRM WebApi helpers (src/crm.js)', () => {
    const originalXrm = window.Xrm;

    beforeEach(() => {
        delete window.Xrm;
    });

    afterEach(() => {
        if (originalXrm === undefined) {
            delete window.Xrm;
        } else {
            window.Xrm = originalXrm;
        }
    });

    it('getXrm throws when Xrm is not present', () => {
        expect(() => Crm.getXrm()).toThrow('Not found Xrm');
    });

    it('ExecuteCustomAction parses valid custom action output', async () => {
        window.Xrm = {
            WebApi: {
                online: {
                    execute: vi.fn().mockResolvedValue({
                        ok: true,
                        json: async () => ({ output: JSON.stringify({ languagecode: 1033 }) }),
                    }),
                },
            },
        };
        const res = await Crm.ExecuteCustomAction('GetLanguageCode', {});
        expect(res).toEqual({ languagecode: 1033 });
    });

    it('ExecuteCustomAction returns valid JSON error message on HTTP failure or missing output', async () => {
        window.Xrm = {
            WebApi: {
                online: {
                    execute: vi.fn().mockResolvedValue({ ok: false }),
                },
            },
        };
        const res1 = await Crm.ExecuteCustomAction('GetViewId', { entity_logical_name: 'account' });
        expect(res1.ok).toBe(false);
        expect(() => JSON.parse(res1.message)).not.toThrow();

        window.Xrm.WebApi.online.execute = vi.fn().mockResolvedValue({
            ok: true,
            json: async () => ({ output: undefined }),
        });
        const res2 = await Crm.ExecuteCustomAction('GetViewId', { entity_logical_name: 'account' });
        expect(res2.ok).toBe(false);
    });

    it('GetViewId falls back to GUID.EMPTY when offline', async () => {
        expect(await Crm.GetViewId('account', 'Active Accounts')).toBe(GUID.EMPTY);
    });

    it('ShowConfirm returns offline fallback instead of undefined when Xrm is missing', async () => {
        const res = await Crm.ShowConfirm('Confirm?');
        expect(res).toEqual({ confirmed: false, offline: true });
    });
});
