import { describe, it, expect } from 'vitest';
import { createMockEditor } from './testHarness';
import { setTraitText } from '../src/components/control/baseControl';

describe('All 24 Control components full coverage', () => {
    it('covers baseControl.setTraitText with & without trait/set', () => {
        setTraitText({ getTrait: () => null }, 'x', 'val');
        const traitAttr = { attributes: {} };
        setTraitText({ getTrait: () => traitAttr }, 'x', 'Hello');
        expect(traitAttr.attributes.text).toBe('Hello');
        let setVal = null;
        setTraitText({ getTrait: () => ({ set: (_k, v) => { setVal = v; } }) }, 'x', 'World');
        expect(setVal).toBe('World');
    });

    it('covers simple & parameter-backed controls: label, button, textbox, textarea, richtextbox, datetime, number, dropdown, iframe, regarding, entityoptionset, upload, advfind*, multiselectlookup, spacer, unknown', () => {
        const editor = createMockEditor({ runInit: true });

        const addBlock = (blockId, attrs) => {
            const html = editor.Blocks.get(blockId).attributes.content;
            const comp = editor.addComponents(html)[0];
            // Render in default/empty (error) state
            comp.view.render();
            // Render in valid + required + disabled + hidden state
            comp.setAttributes({ ...comp.getAttributes(), ...attrs });
            comp.view.render();
            return comp;
        };

        // Label inside SectionComponent with rows > 1
        const sec = editor.addComponents(`<fieldset class="DDBSection"><legend>S</legend></fieldset>`)[0];
        const label = sec.append(editor.Blocks.get('block_label').attributes.content)[0];
        label.view.render();
        label.setAttributes({ ...label.getAttributes(), logicalname: 'pl_lbl', label: 'My Label', rows: 3, visible: '1' });
        label.view.render();
        expect(label.toFormXml()).toContain('<row />');
        label.changedLabel();
        label.setAttributes({ ...label.getAttributes(), visible: '0' });
        label.view.render();

        // Button
        const btn = addBlock('block_button', { logicalname: 'pl_btn', label: 'Submit', visible: '1', disabled: '1', eventid: 'EV1' });
        btn.changedButton();
        expect(btn.toFormXml()).toContain('Submit');

        // TextBox (all types: Text, Email, URL, Phone, Ticker Symbol, unknown)
        const tb = addBlock('block_textbox', { logicalname: 'pl_tb', label: 'Name', textboxtype: 'Text', required: '1', disabled: '1', visible: '1' });
        tb.changedTextBox();
        ['Text', 'Email', 'URL', 'Phone', 'Ticker Symbol', 'Invalid'].forEach((t) => {
            tb.setAttributes({ ...tb.getAttributes(), textboxtype: t });
            expect(tb.toFormXml()).toContain('<control');
            tb.view.render();
        });

        // TextArea
        const ta = addBlock('block_textarea', { logicalname: 'pl_ta', label: 'Notes', rows: 3, required: '1', disabled: '1', visible: '1' });
        ta.changedTextArea();
        expect(ta.toFormXml()).toContain('<row />');

        // RichTextBox
        const rtb = addBlock('block_rich_text_box', { logicalname: 'pl_rtb', label: 'Body', rows: 4, lib: 'pl_/cfg.json', required: '1', disabled: '1', visible: '1' });
        rtb.changedRichTextBox();
        expect(rtb.toFormXml()).toContain('<row />');

        // DateTime (Date, DateAndTime, Time)
        const dt = addBlock('block_datetime', { logicalname: 'pl_dt', label: 'When', datetimetype: 'Date', required: '1', disabled: '1', visible: '1' });
        dt.changedDateTime();
        ['Date', 'DateAndTime', 'Time'].forEach((t) => {
            dt.setAttributes({ ...dt.getAttributes(), datetimetype: t });
            expect(dt.toFormXml()).toContain('<control');
            dt.view.render();
        });

        // Number (WholeNumber, DecimalNumber, FloatingPointNumber, Currency, Invalid)
        const num = addBlock('block_number', { logicalname: 'pl_num', label: 'Qty', numbertype: 'Currency', required: '1', disabled: '1', visible: '1', min: 0, max: 100, precision: 2 });
        num.changedNumber();
        ['WholeNumber', 'DecimalNumber', 'FloatingPointNumber', 'Currency', 'Invalid'].forEach((t) => {
            num.setAttributes({ ...num.getAttributes(), numbertype: t });
            expect(num.toFormXml()).toContain('<control');
            num.view.render();
        });

        // Dropdown (Language, TimeZone, Duration, Invalid)
        const dd = addBlock('block_dropdown', { logicalname: 'pl_dd', label: 'TZ', dropdowntype: 'TimeZone', required: '1', disabled: '1', visible: '1' });
        dd.changedDropDown();
        ['Language', 'TimeZone', 'Duration', 'Invalid'].forEach((t) => {
            dd.setAttributes({ ...dd.getAttributes(), dropdowntype: t });
            expect(dd.toFormXml()).toContain('<control');
            dd.view.render();
        });

        // Iframe
        const ifr = addBlock('block_iframe', { logicalname: 'pl_ifr', label: 'Frame', url: 'https://example.com', rows: 3, visible: '1' });
        ifr.changedIframe();
        expect(ifr.toFormXml()).toContain('https://example.com');

        // Regarding
        const reg = addBlock('block_regarding', { logicalname: 'pl_reg', label: 'Regarding', required: '1', disabled: '1', visible: '1' });
        reg.changedRegarding();
        expect(reg.toFormXml()).toContain('<control');

        // EntityOptionSet
        const eos = addBlock('block_entity_optionset', { logicalname: 'pl_eos', label: 'Entity', para_entitylogicalname: 'pl_p1', required: '1', disabled: '1', visible: '1' });
        eos.changedEntityOptionSet();
        expect(eos.toFormXml()).toContain('<control');

        // Upload
        const up = addBlock('block_upload', { logicalname: 'pl_up', label: 'Upload', para_attachment_file_name: 'p1', para_uploaded_file_size: 'p2', visible: '1' });
        up.changedUpload();
        expect(up.toFormXml()).toContain('<control');

        // AdvFind, AdvFindResult, AdvFindAndResult
        const af = addBlock('block_advfind', { logicalname: 'pl_af', label: 'AF', para_fetchxml: 'p1', para_entitylogicalname: 'p2', para_isvalid: 'p3', para_validationerrormessage: 'p4', visible: '1' });
        af.changedAdvFind();
        expect(af.toFormXml()).toContain('<control');

        const afr = addBlock('block_advfind_result', { logicalname: 'pl_afr', label: 'AFR', rows: 4, para_fetchxml: 'p1', para_entitylogicalname: 'p2', para_layout_xml: 'p3', para_selected_records: 'p4', visible: '1' });
        afr.changedAdvFindResult();
        expect(afr.toFormXml()).toContain('<control');

        const afar = addBlock('block_advfind_and_result', { logicalname: 'pl_afar', label: 'AFAR', rows: 4, para_fetchxml: 'p1', para_entitylogicalname: 'p2', visible: '1' });
        afar.changedAdvFindAndResult();
        expect(afar.toFormXml()).toContain('<control');

        // MultiselectLookup
        const msl = addBlock('block_multiselect_lookup', { logicalname: 'pl_msl', label: 'MSL', para_targetentities: 'p1', para_selectedentities: 'p2', para_isdisabled: 'p3', para_disablemru: 'p4', visible: '1' });
        msl.changedMultiselectLookup();
        expect(msl.toFormXml()).toContain('<control');

        // Spacer
        const sp = editor.addComponents(`<div class="DDBControlSpacer"><div class="DDBControlLabel"></div><div class="DDBControlControl"></div></div>`)[0];
        sp.view.render();
        sp.setAttributes({ ...sp.getAttributes(), logicalname: 'pl_sp', label: 'Gap', visible: '0' });
        sp.view.render();
        expect(sp.toFormXml()).toBe('<row />');

        // Unknown
        const unk = editor.addComponents(`<div class="DDBControlUnknown"><div class="DDBControlLabel"></div><div class="DDBControlControl"></div></div>`)[0];
        unk.view.render();
        unk.setAttributes({ ...unk.getAttributes(), logicalname: 'pl_unk', row: '<row><cell/></row>' });
        unk.changedUnknown();
        expect(unk.toFormXml()).toBe('<row><cell/></row>');
    });

    it('covers async controls: lookup, chart, subgrid, optionset, twooptions', async () => {
        const editor = createMockEditor({ runInit: true });

        // Lookup
        const lk = editor.addComponents(editor.Blocks.get('block_lookup').attributes.content)[0];
        lk.renderLookup();
        lk.setAttributes({
            ...lk.getAttributes(),
            logicalname: 'pl_lk',
            label: 'Customer',
            entitylogicalname01: 'account',
            viewid01: '{111},{222}',
            entitylogicalname02: 'contact',
            required: '1',
            disabled: '1',
            visible: '1',
        });
        await lk.changedLookup();
        expect(await lk.getViewNames('', '')).toBe('');
        expect(await lk.getViewNames('account', ',')).toBe('');
        expect(lk.toFormXml()).toContain('<TargetEntity>');

        // Chart
        const ch = editor.addComponents(editor.Blocks.get('block_chart').attributes.content)[0];
        ch.renderChart();
        ch.setAttributes({
            ...ch.getAttributes(),
            logicalname: 'pl_ch',
            label: 'Sales Chart',
            entitylogicalname: 'account',
            viewids: '{V1},{V2}',
            visualizationid: '{C1}',
            rows: 5,
            visible: '1',
        });
        await ch.changedChart();
        expect(ch.toFormXml()).toContain('<ChartGridMode>Chart</ChartGridMode>');

        // Subgrid
        const sg = editor.addComponents(editor.Blocks.get('block_subgrid').attributes.content)[0];
        sg.renderSubgrid();
        sg.setAttributes({
            ...sg.getAttributes(),
            logicalname: 'pl_sg',
            label: 'Accounts',
            entitylogicalname: 'account',
            viewids: '{V1},{V2}',
            perpage: 10,
            rows: 5,
            visible: '1',
        });
        await sg.changedSubgrid();
        expect(sg.toFormXml()).toContain('<ChartGridMode>Grid</ChartGridMode>');

        // OptionSet: dynamic=1, dynamic=0 Global (OptionSet & MultiSelect), dynamic=0 Local
        const os = editor.addComponents(editor.Blocks.get('block_optionset').attributes.content)[0];
        os.renderOptionSet();
        os.setAttributes({ ...os.getAttributes(), logicalname: 'pl_os', label: 'Status', optionsettype: 'OptionSet', dynamic: '1', required: '1', disabled: '1', visible: '1' });
        await os.changedOptionSet();
        expect(os.toFormXml()).toContain('<OptionSetId>');

        os.setAttributes({ ...os.getAttributes(), dynamic: '0', optionsetname: 'pl_globaloptionset', default: '100000001' });
        await os.changedOptionSet();
        os.getTrait('logicaltype').setValue('0');
        os.getTrait('optionsettype').setValue('OptionSet');
        os.getTrait('optionsetname').setValue('pl_globaloptionset');
        await os.changedOptionSetLogicalType();

        os.getTrait('logicaltype').setValue('1');
        os.setAttributes({ ...os.getAttributes(), entitylogicalname01: 'account' });
        await os.changedOptionSetLogicalType();
        os.getTrait('entitylogicalname01').setValue('account');
        await os.changedOptionSetValue();

        os.setAttributes({ ...os.getAttributes(), optionsettype: 'MultiSelect OptionSet' });
        await os.changedOptionSet();
        expect(os.getClassId()).toBeTruthy();
        os.setAttributes({ ...os.getAttributes(), optionsettype: 'Unknown' });
        expect(os.getClassId()).toBe('???');

        // TwoOptions: Checkbox, Dropdown, Toggle, Invalid + local entity + values
        const to = editor.addComponents(editor.Blocks.get('block_twooptions').attributes.content)[0];
        to.setAttributes({
            ...to.getAttributes(),
            logicalname: 'pl_to',
            label: 'Agree',
            twooptionstype: 'Checkbox',
            entitylogicalname01: 'contact',
            optionsetname: 'contact_donotemail',
            default: '0',
            required: '1',
            disabled: '1',
            visible: '1',
        });
        await to.changedTwoOptions();
        to.getTrait('entitylogicalname01')?.setValue('contact');
        await to.changedOptionSetLocalEntity();
        to.getTrait('optionsetname')?.setValue('contact_donotemail');
        await to.changedOptionSetLocalValue();
        ['Checkbox', 'Dropdown', 'Toggle', 'Invalid'].forEach((t) => {
            to.setAttributes({ ...to.getAttributes(), twooptionstype: t });
            expect(to.toFormXml()).toContain('<control');
            to.view.render();
        });
    });
});
