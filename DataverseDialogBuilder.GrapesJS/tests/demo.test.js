import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { DEMO_TABS } from '../src/commands/demo';

describe('20-tab Demo configuration & runtime script consistency', () => {
    it('DEMO_TABS defines 20 unique tabs with valid ids, keys, and titles', () => {
        expect(DEMO_TABS).toHaveLength(20);
        const ids = DEMO_TABS.map((t) => t.id);
        const keys = DEMO_TABS.map((t) => t.key);
        expect(new Set(ids).size).toBe(20);
        expect(new Set(keys).size).toBe(20);
        for (const tab of DEMO_TABS) {
            expect(tab.id).toMatch(/^pl_tab_[a-z_]+$/);
            expect(tab.title.length).toBeGreaterThan(0);
        }
    });

    it('DataverseDialogBuilder2.js has no debugger statements and matches all 20 DEMO_TABS ids', () => {
        const runtimePath = path.resolve(__dirname, '../../DataverseDialogBuilder.WebResource/js/DataverseDialogBuilder2.js');
        const content = fs.readFileSync(runtimePath, 'utf8');

        expect(content).not.toMatch(/\bdebugger\s*;/);
        expect(content).toContain('OnClickClose');
        expect(content).toContain('OnClickMoveTab');
        expect(content).toContain('OnClickJumpTab');

        for (const tab of DEMO_TABS) {
            expect(content, `DataverseDialogBuilder2.js should reference ${tab.id}`).toContain(`'${tab.id}'`);
        }
    });
});
