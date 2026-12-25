import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { parseXmlToObject, serializeXmlNode } from '../src/xmlParser';
import {
    buildControlDescriptionMap,
    getFirstCustomControl,
    getTextBoxType,
    getNumberType,
    getDropdownType,
    getOptionSetType,
    getTwoOptionsType,
    stripWebresourcePrefix,
    getFirstHandler,
} from '../src/commands/open';
import { extractApiVersion, parseErrorMessage } from '../src/commands/savePublish';
import { formatCodeSafe } from '../src/commands/code';
import { regenerateClonedIds } from '../src/index';
import * as GUID from '../src/guid';
import * as ControlName from '../src/controlname';

describe('Commands pure helpers & FormXML parsing', () => {
    it('buildControlDescriptionMap and getFirstCustomControl handle 0, 1, and multiple customControls', () => {
        const single = {
            controldescription: {
                $: { forControl: '{AAA-111}' },
                customcontrol: { $: { name: 'SingleControl' } },
            },
        };
        const map1 = buildControlDescriptionMap(single);
        expect(getFirstCustomControl(map1.get('aaa-111'))?.$?.name).toBe('SingleControl');

        const multi = {
            controldescription: [
                {
                    $: { forControl: '{BBB-222}' },
                    customcontrol: [{ $: { name: 'FirstControl' } }, { $: { name: 'SecondControl' } }],
                },
                {
                    $: { forControl: '{CCC-333}' },
                },
            ],
        };
        const map2 = buildControlDescriptionMap(multi);
        expect(getFirstCustomControl(map2.get('bbb-222'))?.$?.name).toBe('FirstControl');
        expect(getFirstCustomControl(map2.get('ccc-333'))).toBeUndefined();
    });

    it('control type mappers identify all GUIDs and custom controls', () => {
        expect(getTextBoxType(GUID.SLT_TEXT, '')).toBe('Text');
        expect(getTextBoxType(GUID.SLT_TEXT, ControlName.MscrmControls_FieldControls_PhoneNumberControl)).toBe('Phone');
        expect(getTextBoxType(GUID.SLT_EMAIL, '')).toBe('Email');
        expect(getNumberType(GUID.NUMBER_CURRENCY)).toBe('Currency');
        expect(getDropdownType(GUID.DROPDOWN_TIMEZONE)).toBe('TimeZone');
        expect(getOptionSetType(GUID.OPTIONSET_MULTISELECT_OPTIONSET)).toBe('MultiSelect OptionSet');
        expect(getTwoOptionsType(GUID.TWOOPTIONS_CHECKBOX, ControlName.MscrmControls_FieldControls_ToggleControl)).toBe('Toggle');
        expect(getTwoOptionsType(GUID.TWOOPTIONS_CHECKBOX, '')).toBe('Checkbox');
    });

    it('stripWebresourcePrefix only strips $webresource: prefix', () => {
        expect(stripWebresourcePrefix('$webresource:pl_/js/app.js')).toBe('pl_/js/app.js');
        expect(stripWebresourcePrefix('pl_/js/app.js')).toBe('pl_/js/app.js');
        expect(stripWebresourcePrefix(undefined)).toBe('');
    });

    it('getFirstHandler handles both handlers and internalhandlers, scalar or array', () => {
        expect(getFirstHandler({ handlers: { handler: { $: { handlerUniqueId: '{1}' } } } })?.$?.handlerUniqueId).toBe('{1}');
        expect(getFirstHandler({ internalhandlers: { handler: [{ $: { handlerUniqueId: '{2}' } }] } })?.$?.handlerUniqueId).toBe('{2}');
        expect(getFirstHandler(undefined)).toBeUndefined();
    });

    it('savePublish helpers handle 2-digit versions and malformed error JSON', () => {
        expect(extractApiVersion('9.2.24011.123')).toBe('9.2');
        expect(extractApiVersion('10.0.1.0')).toBe('10.0');
        expect(extractApiVersion('')).toBe('9.2');
        expect(parseErrorMessage('{"error":{"message":"Boom"}}', 'fallback')).toBe('Boom');
        expect(parseErrorMessage('not json', 'fallback')).toBe('fallback');
    });

    it('formatCodeSafe formats valid XML and falls back safely on invalid input', () => {
        expect(formatCodeSafe('<form><tabs></tabs></form>')).toContain('<form>');
        expect(formatCodeSafe('not xml at all')).toBe('not xml at all');
    });

    it('regenerateClonedIds recursively regenerates IDs on containers and child controls', () => {
        const childAttrs = { id: 'OLD-ID', uniqueid: 'OLD-UID', logicalname: 'pl_txt' };
        const child = {
            is: () => false,
            get: () => 'ControlTextBoxComponent',
            getAttributes: () => childAttrs,
            setAttributes: (a) => Object.assign(childAttrs, a),
            components: () => [],
        };
        const sectionAttrs = { id: 'OLD-SEC-ID' };
        const section = {
            is: () => false,
            get: () => 'SectionComponent',
            getAttributes: () => sectionAttrs,
            setAttributes: (a) => Object.assign(sectionAttrs, a),
            components: () => [child],
        };

        regenerateClonedIds(section);
        expect(sectionAttrs.id).not.toBe('OLD-SEC-ID');
        expect(childAttrs.id).not.toBe('OLD-ID');
        expect(childAttrs.uniqueid).not.toBe('OLD-UID');
        expect(childAttrs.logicalname).toBe('');
    });

    it('parseXmlToObject and serializeXmlNode handle attributes, text, single/array children, and round-trip serialization', () => {
        const xml = `<form><controlDescriptions><controlDescription forControl="{AAA}"><customControl name="MyCtrl"><parameters><fetchxml type="SingleLine.Text">pl_fetch</fetchxml></parameters></customControl></controlDescription></controlDescriptions><rows><row><cell id="{1}"/></row><row><cell id="{2}"/></row></rows></form>`;
        const parsed = parseXmlToObject(xml);
        const cd = parsed.form.controldescriptions.controldescription;
        expect(cd.$.forControl).toBe('{AAA}');
        expect(cd.customcontrol.$.name).toBe('MyCtrl');
        expect(cd.customcontrol.parameters.fetchxml.$).toEqual({ type: 'SingleLine.Text' });
        expect(cd.customcontrol.parameters.fetchxml._).toBe('pl_fetch');
        expect(Array.isArray(parsed.form.rows.row)).toBe(true);
        expect(parsed.form.rows.row).toHaveLength(2);
        expect(serializeXmlNode(cd)).toContain('forControl="{AAA}"');
        expect(() => parseXmlToObject('<form><broken></form>')).toThrow('Invalid XML');
    });

    it('parses real reference FormXML dialog files from DataverseDialogBuilder.Others without error', () => {
        const othersDir = path.resolve(__dirname, '../../DataverseDialogBuilder.Others/main');
        if (!fs.existsSync(othersDir)) return;
        const xmlFiles = fs.readdirSync(othersDir).filter((f) => f.endsWith('.xml')).slice(0, 25);

        for (const file of xmlFiles) {
            const raw = fs.readFileSync(path.join(othersDir, file), 'utf8');
            const parsed = parseXmlToObject(raw);
            expect(parsed).toBeDefined();
            if (parsed.form?.controldescriptions) {
                const map = buildControlDescriptionMap(parsed.form.controldescriptions);
                expect(map).toBeInstanceOf(Map);
            }
        }
    });
});
