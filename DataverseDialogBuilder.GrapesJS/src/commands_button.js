import Helper from './helper';
import * as Const from './const';
import * as Crm from './crm';
import * as GUID from './guid';
import { openPcfConfiguratorModal } from './pcf';

function isStandaloneMode() {
    try {
        Crm.getXrm();
        return false;
    } catch {
        return true;
    }
}

function setTraitButtonText(trait, text) {
    if (!trait?.el) return;
    trait.el.textContent = text || '\u00A0';
}

export default (editor) => {
    const commands = editor.Commands;

    commands.add(Const.ToolbarFindEvent, {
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

    commands.add('trait_button_select_library', {
        async run(ed) {
            const component = ed.getSelected();
            if (!component) return;
            try {
                const result = await Crm.getXrm().Utility.lookupObjects({
                    defaultEntityType: 'webresource',
                    entityTypes: ['webresource'],
                    allowMultiSelect: false,
                    filters: [{
                        filterXml: "<filter type='or'><condition attribute='webresourcetype' operator='eq' value='3' /></filter>",
                        entityLogicalName: 'webresource',
                    }],
                });
                if (Array.isArray(result) && result.length > 0) {
                    const name = result[0]?.name ?? '';
                    component.getTrait('lib')?.setValue(name);
                    setTraitButtonText(component.getTrait('button_lib'), name);
                }
            } catch {
                if (isStandaloneMode()) {
                    component.getTrait('lib')?.setValue('pl_/js/dialog.js');
                    setTraitButtonText(component.getTrait('button_lib'), 'pl_/js/dialog.js');
                }
            }
        },
    });

    const createSelectEntityCommand = (entityname) => ({
        async run(ed) {
            const component = ed.getSelected();
            if (!component) return;
            try {
                const result = await Crm.getXrm().Utility.lookupObjects({
                    defaultEntityType: 'entity',
                    entityTypes: ['entity'],
                    allowMultiSelect: false,
                });
                if (Array.isArray(result) && result.length > 0) {
                    const name = result[0]?.name?.toLowerCase() ?? '';
                    component.getTrait(entityname)?.setValue(name);
                    setTraitButtonText(component.getTrait(`button_${entityname}`), name);
                }
            } catch {
                if (isStandaloneMode()) {
                    component.getTrait(entityname)?.setValue('account');
                    setTraitButtonText(component.getTrait(`button_${entityname}`), 'account');
                }
            }
        },
    });
    ['entitylogicalname', 'entitylogicalname01', 'entitylogicalname02', 'entitylogicalname03', 'entitylogicalname04', 'entitylogicalname05'].forEach((name, idx) => {
        const cmdId = idx === 0 ? 'trait_button_select_entity' : `trait_button_select_entity_0${idx}`;
        commands.add(cmdId, createSelectEntityCommand(name));
    });

    const createSelectViewCommand = (entityname, viewid) => ({
        async run(ed) {
            const component = ed.getSelected();
            if (!component) return;
            const traitEntityName = component.getTrait(entityname);
            if (!traitEntityName) return;
            try {
                const output = await Crm.GetObjectTypeCode(traitEntityName.getValue());
                const result = await Crm.getXrm().Utility.lookupObjects({
                    defaultEntityType: 'savedquery',
                    entityTypes: ['savedquery'],
                    allowMultiSelect: viewid === 'viewids' || viewid === 'viewid01',
                    filters: [{
                        filterXml: `<filter type='or'><condition attribute='returnedtypecode' operator='eq' value='${output.object_type_code}' /></filter>`,
                        entityLogicalName: 'savedquery',
                    }],
                });
                if (Array.isArray(result) && result.length > 0) {
                    const viewids = result.map((r) => r?.id?.toUpperCase()).filter(Boolean).join(',');
                    const viewnames = result.map((r) => r?.name).filter(Boolean).join(',');
                    component.getTrait(viewid)?.setValue(viewids);
                    setTraitButtonText(component.getTrait(`button_${viewid}`), viewnames);
                }
            } catch {
                if (isStandaloneMode()) {
                    component.getTrait(viewid)?.setValue(GUID.EMPTY);
                    setTraitButtonText(component.getTrait(`button_${viewid}`), 'Account Lookup View');
                }
            }
        },
    });
    commands.add('trait_button_select_viewids', createSelectViewCommand('entitylogicalname', 'viewids'));
    for (let i = 1; i <= 5; i++) {
        commands.add(`trait_button_select_viewid_0${i}`, createSelectViewCommand(`entitylogicalname0${i}`, `viewid0${i}`));
    }

    commands.add('trait_button_configure_pcf', {
        async run(ed) {
            const component = ed.getSelected();
            if (!component) return;
            await openPcfConfiguratorModal(ed, component);
        },
    });
};
