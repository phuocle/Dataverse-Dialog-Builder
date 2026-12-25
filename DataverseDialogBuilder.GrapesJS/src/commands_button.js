import Helper from './helper';
import * as Const from './const';
import * as Crm from './crm';
import * as GUID from './guid';

export default (editor, opts = {}) => {
    const commands = editor.Commands;

    const command_tlb_find_event = () => ({
        run(e) {
            const component = editor.getSelected();
            if (!component) return;
            const attr = component.getAttributes();
            if (!Helper.isEmpty(attr?.eventid)) {
                const match = e.getWrapper()?.find('.DDBEvent')?.find(
                    (comp) => comp.getAttributes().uniqueid === attr.eventid
                );
                if (match) {
                    e.select(match);
                }
            }
        },
    });
    commands.add(Const.ToolbarFindEvent, command_tlb_find_event());

    const setTraitButtonText = (trait, text) => {
        if (!trait?.el) return;
        trait.el.textContent = text || '\u00A0';
    };

    const trait_button_select_library = () => ({
        async run(ed) {
            const component = ed.getSelected();
            if (!component) return;
            try {
                const lookupOptions = {
                    defaultEntityType: 'webresource',
                    entityTypes: ['webresource'],
                    allowMultiSelect: false,
                    filters: [
                        {
                            filterXml: "<filter type='or'><condition attribute='webresourcetype' operator='eq' value='3' /></filter>",
                            entityLogicalName: 'webresource',
                        },
                    ],
                };
                const result = await Crm.getXrm().Utility.lookupObjects(lookupOptions);
                if (Array.isArray(result) && result.length > 0) {
                    const name = result[0]?.name ?? '';
                    component.getTrait('lib')?.setValue(name);
                    setTraitButtonText(component.getTrait('button_lib'), name);
                }
            } catch {
                // Only populate fallback when running standalone without Xrm
                let hasXrm = false;
                try {
                    Crm.getXrm();
                    hasXrm = true;
                } catch { /* standalone */ }
                if (!hasXrm) {
                    component.getTrait('lib')?.setValue('pl_/js/dialog.js');
                    setTraitButtonText(component.getTrait('button_lib'), 'pl_/js/dialog.js');
                }
            }
        },
    });
    commands.add('trait_button_select_library', trait_button_select_library());

    const trait_button_select_entity = (entityname) => ({
        async run(ed) {
            const component = ed.getSelected();
            if (!component) return;
            try {
                const lookupOptions = {
                    defaultEntityType: 'entity',
                    entityTypes: ['entity'],
                    allowMultiSelect: false,
                };
                const result = await Crm.getXrm().Utility.lookupObjects(lookupOptions);
                if (Array.isArray(result) && result.length > 0) {
                    const name = result[0]?.name?.toLowerCase() ?? '';
                    component.getTrait(entityname)?.setValue(name);
                    setTraitButtonText(component.getTrait(`button_${entityname}`), name);
                }
            } catch {
                let hasXrm = false;
                try {
                    Crm.getXrm();
                    hasXrm = true;
                } catch { /* standalone */ }
                if (!hasXrm) {
                    component.getTrait(entityname)?.setValue('account');
                    setTraitButtonText(component.getTrait(`button_${entityname}`), 'account');
                }
            }
        },
    });
    ['entitylogicalname', 'entitylogicalname01', 'entitylogicalname02', 'entitylogicalname03', 'entitylogicalname04', 'entitylogicalname05'].forEach((name, idx) => {
        const cmdId = idx === 0 ? 'trait_button_select_entity' : `trait_button_select_entity_0${idx}`;
        commands.add(cmdId, trait_button_select_entity(name));
    });

    const trait_button_select_view = (entityname, viewid) => ({
        async run(ed) {
            const component = ed.getSelected();
            if (!component) return;
            const trait_entityname = component.getTrait(entityname);
            if (!trait_entityname) return;
            try {
                const output = await Crm.GetObjectTypeCode(trait_entityname.getValue());
                const lookupOptions = {
                    defaultEntityType: 'savedquery',
                    entityTypes: ['savedquery'],
                    allowMultiSelect: viewid === 'viewids' || viewid === 'viewid01',
                    filters: [
                        {
                            filterXml: `<filter type='or'><condition attribute='returnedtypecode' operator='eq' value='${output.object_type_code}' /></filter>`,
                            entityLogicalName: 'savedquery',
                        },
                    ],
                };
                const result = await Crm.getXrm().Utility.lookupObjects(lookupOptions);
                if (Array.isArray(result) && result.length > 0) {
                    const viewids = result.map((r) => r?.id?.toUpperCase()).filter(Boolean).join(',');
                    const viewnames = result.map((r) => r?.name).filter(Boolean).join(',');
                    component.getTrait(viewid)?.setValue(viewids);
                    setTraitButtonText(component.getTrait(`button_${viewid}`), viewnames);
                }
            } catch {
                let hasXrm = false;
                try {
                    Crm.getXrm();
                    hasXrm = true;
                } catch { /* standalone */ }
                if (!hasXrm) {
                    component.getTrait(viewid)?.setValue(GUID.EMPTY);
                    setTraitButtonText(component.getTrait(`button_${viewid}`), 'Account Lookup View');
                }
            }
        },
    });
    commands.add('trait_button_select_viewids', trait_button_select_view('entitylogicalname', 'viewids'));
    for (let i = 1; i <= 5; i++) {
        commands.add(`trait_button_select_viewid_0${i}`, trait_button_select_view(`entitylogicalname0${i}`, `viewid0${i}`));
    }
};
