import { describe, it, expect } from 'vitest';
import { createMockEditor } from './testHarness';

describe('Container & Metadata components full coverage', () => {
    it('covers all 8 container components: init, render, change handlers, and toFormXml', () => {
        const editor = createMockEditor({ runInit: true });

        // Header
        const header = editor.addComponents(`<fieldset class="DDBHeader"><legend>Header</legend><div class="DDBLabel" logicalname="pl_h1" label="H1"></div></fieldset>`)[0];
        header.view.render();
        expect(header.toFormXml()).toContain('<header');

        // Footer
        const footer = editor.addComponents(`<fieldset class="DDBFooter"><legend>Footer</legend><div class="DDBButton" logicalname="pl_ok" label="OK"></div></fieldset>`)[0];
        footer.view.render();
        expect(footer.toFormXml()).toContain('<footer');

        // Tabs + Tab + TabHeader + TabFooter + Sections + 3 Sections (tests 100%, 50%, 33% widths)
        const tabs = editor.addComponents(`
            <fieldset class="DDBTabs"><legend>Tabs</legend>
                <fieldset class="DDBTab"><legend>Tab</legend>
                    <fieldset class="DDBTabHeader"><legend>Tab Header</legend><div class="DDBLabel" logicalname="pl_th1" label="TH1"></div></fieldset>
                    <fieldset class="DDBSections"><legend>Sections</legend>
                        <fieldset class="DDBSection"><legend>Sec1</legend></fieldset>
                    </fieldset>
                    <fieldset class="DDBTabFooter"><legend>Tab Footer</legend><div class="DDBButton" logicalname="pl_tf1" label="TF1"></div></fieldset>
                </fieldset>
            </fieldset>
        `)[0];

        const tab = tabs.findType('TabComponent')[0];
        const tabHeader = tabs.findType('TabHeaderComponent')[0];
        const tabFooter = tabs.findType('TabFooterComponent')[0];
        const sections = tabs.findType('SectionsComponent')[0];
        const sec1 = tabs.findType('SectionComponent')[0];

        // Tab render: missing logicalname & hidden vs valid & visible
        tab.setAttributes({ ...tab.getAttributes(), logicalname: '', visible: '0' });
        tab.changedTab();
        expect(tab.getClasses()).toContain('BackgroundRed');
        expect(tab.getClasses()).toContain('Visibled');
        tab.setAttributes({ ...tab.getAttributes(), logicalname: 'pl_tab1', visible: '1' });
        tab.changedTab();
        expect(tab.getClasses()).not.toContain('BackgroundRed');

        // Section widths: 1 section (100%), 2 sections (50%), 3 sections (33%)
        expect(sec1.getSectionWidth()).toBe(100);
        const sec2 = sections.append(`<fieldset class="DDBSection"><legend>Sec2</legend></fieldset>`)[0];
        expect(sec1.getSectionWidth()).toBe(50);
        const sec3 = sections.append(`<fieldset class="DDBSection"><legend>Sec3</legend></fieldset>`)[0];
        expect(sec1.getSectionWidth()).toBe(33);

        // Section render error vs valid
        sec1.setAttributes({ ...sec1.getAttributes(), logicalname: '', labelwidth: '', visible: '0' });
        sec1.changedSection();
        expect(sec1.getClasses()).toContain('BackgroundRed');
        sec1.setAttributes({ ...sec1.getAttributes(), logicalname: 'pl_sec1', label: 'Section 1', labelwidth: 115, visible: '1' });
        sec1.changedSection();
        expect(sec1.getClasses()).not.toContain('BackgroundRed');
        sec2.view.render();
        sec3.view.render();

        tabHeader.view.render();
        tabFooter.view.render();
        sections.view.render();
        tabs.view.render();

        const tabsXml = tabs.toFormXml();
        expect(tabsXml).toContain('<tabs>');
        expect(tabsXml).toContain('<tabheader');
        expect(tabsXml).toContain('<tabfooter');
        expect(tabsXml).toContain("width='33%'");
    });

    it('covers all 4 metadata components: metadata, event, javascript, parameter', async () => {
        const editor = createMockEditor({ runInit: true });

        // Metadata
        const meta = editor.addComponents(`<fieldset class="DDBMetadata"><legend>Metadata</legend></fieldset>`)[0];
        await meta.init();
        meta.view.render();
        expect(meta.getClasses()).toContain('BackgroundRed');
        meta.setAttributes({ ...meta.getAttributes(), logicalname: 'pl_dlg', languagecode: '1033', description: 'Desc' });
        meta.changedModel();
        expect(meta.getClasses()).not.toContain('BackgroundRed');

        // Button for Event onclick matching
        const btn = editor.addComponents(`<div class="DDBButton" logicalname="pl_btn_ok" eventid="EV-MATCH"></div>`)[0];
        expect(btn.getAttributes().logicalname).toBe('pl_btn_ok');

        // Event (error -> valid onclick with context=1 & params -> context=0 without params -> context=0 with params)
        const ev = meta.append(`<div class="DDBEvent"></div>`)[0];
        ev.view.render();
        expect(ev.getClasses()).toContain('BackgroundRed');
        ev.setAttributes({
            ...ev.getAttributes(),
            uniqueid: 'EV-MATCH',
            eventtype: 'onclick',
            lib: 'pl_/js/app.js',
            func: 'Ns.OnClick',
            context: '1',
            parameters: '"x"',
        });
        ev.changedEvent();
        expect(ev.getClasses()).not.toContain('BackgroundRed');
        expect(ev.toFormXml()).toContain('attribute="pl_btn_ok"');

        ev.setAttributes({ ...ev.getAttributes(), context: '0', parameters: '' });
        ev.view.render();
        ev.setAttributes({ ...ev.getAttributes(), context: '0', parameters: '"p"' });
        ev.view.render();

        // JavaScript
        const js = meta.append(`<div class="DDBJavaScript"></div>`)[0];
        js.view.render();
        expect(js.getClasses()).toContain('BackgroundRed');
        js.setAttributes({ ...js.getAttributes(), lib: 'pl_/js/lib.js' });
        js.changedJavaScript();
        expect(js.getClasses()).not.toContain('BackgroundRed');
        expect(js.toFormXml()).toContain('$webresource:pl_/js/lib.js');

        // Parameter
        const param = meta.append(`<div class="DDBParameter"></div>`)[0];
        param.view.render();
        expect(param.getClasses()).toContain('BackgroundRed');
        param.setAttributes({ ...param.getAttributes(), logicalname: 'pl_param1', parametertype: 'SafeString' });
        param.changedParameter();
        expect(param.getClasses()).not.toContain('BackgroundRed');
        expect(param.toFormXml()).toContain("name='pl_param1'");
    });
});
