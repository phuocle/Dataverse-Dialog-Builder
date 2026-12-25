import { describe, it, expect } from 'vitest';
import Helper from '../src/helper';

describe('Helper utilities', () => {
    it('toArray normalizes null, undefined, scalar, and array', () => {
        expect(Helper.toArray(undefined)).toEqual([]);
        expect(Helper.toArray(null)).toEqual([]);
        expect(Helper.toArray('a')).toEqual(['a']);
        expect(Helper.toArray({ id: 1 })).toEqual([{ id: 1 }]);
        expect(Helper.toArray([1, 2])).toEqual([1, 2]);
    });

    it('toNumber and toNumberWithDefault coerce numbers and handle empty/NaN safely', () => {
        expect(Helper.toNumber('42')).toBe(42);
        expect(Helper.toNumber('')).toBe(0);
        expect(Helper.toNumber('   ')).toBe(0);
        expect(Helper.toNumber(null)).toBe(0);
        expect(Helper.toNumber('abc')).toBe(0);

        expect(Helper.toNumberWithDefault('15', 100)).toBe(15);
        expect(Helper.toNumberWithDefault('', 100)).toBe(100);
        expect(Helper.toNumberWithDefault('   ', 100)).toBe(100);
        expect(Helper.toNumberWithDefault(undefined, 100)).toBe(100);
        expect(Helper.toNumberWithDefault('not-a-num', 5)).toBe(5);
    });

    it('boolean helpers treat null, undefined, empty string, 0, and false as false', () => {
        for (const falsy of [undefined, null, '', '0', 'false', false]) {
            expect(Helper.isTrue(falsy)).toBe(false);
            expect(Helper.isFalse(falsy)).toBe(true);
            expect(Helper.toTrueFalse(falsy)).toBe(false);
            expect(Helper.to01(falsy)).toBe('0');
        }
        for (const truthy of ['1', 'true', true]) {
            expect(Helper.isTrue(truthy)).toBe(true);
            expect(Helper.isFalse(truthy)).toBe(false);
            expect(Helper.toTrueFalse(truthy)).toBe(true);
            expect(Helper.to01(truthy)).toBe('1');
        }
        expect(Helper.to01WithDefault(undefined, '1')).toBe('1');
        expect(Helper.to01WithDefault('', '0')).toBe('0');
        expect(Helper.to01WithDefault('false', '1')).toBe('0');
        expect(Helper.to01WithDefault('true', '0')).toBe('1');
    });

    it('GUID helpers strip braces and generate UUIDs when empty', () => {
        expect(Helper.cleanGUID('{abc-123}')).toBe('abc-123');
        expect(Helper.cleanGUID(null)).toBe('');
        expect(Helper.cleanGUIDWithDefaultNewGuid('{abc-123}')).toBe('ABC-123');
        expect(Helper.cleanGUIDWithDefaultNewGuid('')).toMatch(/^[0-9A-F-]{36}$/);
        expect(Helper.toGuid('{undefined}')).toMatch(/^[0-9a-f-]{36}$/);
        expect(Helper.toGuid('{ABC-123}')).toBe('ABC-123');
    });

    it('getRowsClass avoids Rowundefined and caps at Row10', () => {
        expect(Helper.getRowsClass(undefined)).toBe('');
        expect(Helper.getRowsClass('')).toBe('');
        expect(Helper.getRowsClass(0)).toBe('');
        expect(Helper.getRowsClass('3')).toBe('Row3');
        expect(Helper.getRowsClass(10)).toBe('Row10');
        expect(Helper.getRowsClass(25)).toBe('Row10');
    });

    it('validation helpers handle null/undefined without throwing', () => {
        expect(Helper.isValidId(undefined)).toBe(false);
        expect(Helper.isValidId(null)).toBe(false);
        expect(Helper.isValidId('pl_name')).toBe(true);
        expect(Helper.isValidId('PL_Name')).toBe(true);
        expect(Helper.isValidId('nounderscore')).toBe(false);

        expect(Helper.isLogicalName(undefined)).toBe(false);
        expect(Helper.isLogicalName('pl_field_1')).toBe(true);
        expect(Helper.isLogicalName('PL_Field')).toBe(false);

        expect(Helper.isWebresource(undefined)).toBe(false);
        expect(Helper.isWebresource('pl_/js/dialog.js')).toBe(true);
        expect(Helper.isWebresource('invalid')).toBe(false);

        expect(Helper.isValidName(null)).toBe(false);
        expect(Helper.isValidName('MyFunc.OnLoad')).toBe(true);
    });

    it('escapeXml escapes all 5 XML special characters safely', () => {
        expect(Helper.escapeXml(undefined)).toBe('');
        expect(Helper.escapeXml(`a < b & c > "d" 'e'`)).toBe('a &lt; b &amp; c &gt; &quot;d&quot; &apos;e&apos;');
    });

    it('ShowHideLogicalName reads Backbone model .get("active") and escapes output', () => {
        const activeEditor = {
            Panels: {
                getButton: () => ({ get: (k) => k === 'active' }),
            },
        };
        const inactiveEditor = {
            Panels: {
                getButton: () => ({ get: () => false }),
            },
        };
        expect(Helper.ShowHideLogicalName(activeEditor, 'PL_Test')).toBe(`<span class='LogicalName'>pl_test</span>`);
        expect(Helper.ShowHideLogicalName(activeEditor, '<script>')).toBe(`<span class='LogicalName'>&lt;script&gt;</span>`);
        expect(Helper.ShowHideLogicalName(inactiveEditor, 'pl_test')).toBe('');
        expect(Helper.ShowHideLogicalName(activeEditor, undefined)).toBe('');
    });

    it('GetFormXml escapes controlDescription parameters and handles missing sections safely', () => {
        const mockEditor = {
            getComponents: () => [
                { attributes: { type: 'MetadataComponent' }, components: () => [] },
                { attributes: { type: 'TabsComponent' }, toFormXml: () => '<tabs></tabs>' },
            ],
            getWrapper: () => ({
                find: (selector) => {
                    if (selector === '.DDBControlRichTextBox') {
                        return [
                            {
                                getAttributes: () => ({
                                    uniqueid: '11111111-1111-1111-1111-111111111111',
                                    lib: 'https://example.com/cfg?a=1&b=2',
                                }),
                            },
                        ];
                    }
                    return [];
                },
            }),
        };

        const xml = Helper.GetFormXml(mockEditor);
        expect(xml).toContain('https://example.com/cfg?a=1&amp;b=2');
        expect(xml).not.toContain('undefined');
    });
});
