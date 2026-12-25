import { describe, it, expect } from 'vitest';
import * as GUID from '../src/guid';
import * as Const from '../src/const';
import { BLOCK_DEFINITIONS } from '../src/blocks';

describe('GUID & Const invariants', () => {
    it('all Dataverse system GUIDs in src/guid.js are valid braced GUIDs', () => {
        const guidRegex = /^\{[0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{12}\}$/;
        for (const [key, value] of Object.entries(GUID)) {
            expect(value, `GUID.${key} should match braced GUID format`).toMatch(guidRegex);
        }
    });

    it('all SVG icons in src/const.js have valid http://www.w3.org/2000/svg namespace', () => {
        const icons = [Const.IconLock, Const.IconEvent, Const.PcfIcon, Const.IconClick];
        for (const svg of icons) {
            expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
            expect(svg).not.toContain('http =//');
        }
    });

    it('BLOCK_DEFINITIONS has unique IDs and non-empty labels/content', () => {
        const ids = BLOCK_DEFINITIONS.map((b) => b.id);
        expect(new Set(ids).size).toBe(ids.length);
        for (const block of BLOCK_DEFINITIONS) {
            expect(block.label.length).toBeGreaterThan(0);
            expect(block.content.length).toBeGreaterThan(0);
        }
    });
});
