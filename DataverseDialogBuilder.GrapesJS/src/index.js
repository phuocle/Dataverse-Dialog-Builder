import * as Const from './const';
import loadComponents from './components';
import loadBlocks from './blocks';
import loadCommands from './commands';
import loadCommands_Buttons from './commands_button';
import loadPanels from './panels';
import loadTraits from './traits';
import * as Crm from './crm';
import { v4 as uuidv4 } from 'uuid';

const CONTAINER_TYPES = new Set([
    'MetadataComponent',
    'HeaderComponent',
    'FooterComponent',
    'TabsComponent',
    'TabComponent',
    'TabHeaderComponent',
    'TabFooterComponent',
    'SectionsComponent',
    'SectionComponent',
]);

function regenerateClonedIds(component) {
    if (!component) return;
    if (component.is('EventComponent')) {
        component.setAttributes({
            ...component.getAttributes(),
            uniqueid: uuidv4().toUpperCase(),
            func: '',
        });
    } else if (component.is('ParameterComponent')) {
        component.setAttributes({
            ...component.getAttributes(),
            logicalname: '',
        });
    } else if (component.is('JavaScriptComponent')) {
        component.setAttributes({
            ...component.getAttributes(),
            lib: '',
        });
    } else if (component.is('ButtonComponent')) {
        component.setAttributes({
            ...component.getAttributes(),
            logicalname: '',
        });
    } else if (CONTAINER_TYPES.has(component.get?.('type'))) {
        const attr = component.getAttributes();
        if (attr?.id !== undefined) {
            component.setAttributes({
                ...attr,
                id: uuidv4().toUpperCase(),
            });
        }
    } else {
        component.setAttributes({
            ...component.getAttributes(),
            uniqueid: uuidv4().toUpperCase(),
            id: uuidv4().toUpperCase(),
            logicalname: '',
        });
    }

    const children = component.components?.();
    if (children && typeof children.forEach === 'function') {
        children.forEach((child) => regenerateClonedIds(child));
    }
}

export default (editor, opts = {}) => {
    const options = { ...opts };

    loadCommands(editor, options);
    loadCommands_Buttons(editor, options);
    loadPanels(editor, options);
    loadComponents(editor, options);
    loadBlocks(editor, options);
    loadTraits(editor, options);

    editor.on('load', () => {
        editor.Panels.getButton('views', 'open-blocks')?.set('active', true);
        editor.addComponents(Const.NewDDB);
        const dc = editor.DomComponents;
        editor.select(dc.getComponents().at(0));
    });

    editor.on('component:clone', (component) => {
        regenerateClonedIds(component);
    });

    editor.on('component:add', (component) => {
        const parent = component.parent();
        if (!parent) return;

        if (component.is('HeaderComponent')) {
            if (parent.find('.DDBHeader').length > 1) {
                component.remove();
                Crm.ShowAlert(Const.OnlyOneHeader);
            }
        } else if (component.is('FooterComponent')) {
            if (parent.find('.DDBFooter').length > 1) {
                component.remove();
                Crm.ShowAlert(Const.OnlyOneFooter);
            }
        } else if (component.is('TabHeaderComponent')) {
            if (parent.find('.DDBTabHeader').length > 1) {
                component.remove();
                Crm.ShowAlert(Const.OnlyOneTabHeader);
            }
        } else if (component.is('TabFooterComponent')) {
            if (parent.find('.DDBTabFooter').length > 1) {
                component.remove();
                Crm.ShowAlert(Const.OnlyOneTabFooter);
            }
        } else if (component.is('SectionComponent')) {
            if (parent.find('.DDBSection').length > 3) {
                component.remove();
                Crm.ShowAlert(Const.Only3Section);
            }
        } else if (component.is('LabelComponent')) {
            if (parent.is('HeaderComponent') && parent.find('.DDBLabel').length > 2) {
                component.remove();
                Crm.ShowAlert(Const.OnlyTwoLabelInHeader);
            }
        }
    });

    editor.on('component:selected', (component) => {
        const wrapper = editor.DomComponents.getWrapper();
        if (!wrapper) return;

        if (component.is('MetadataComponent')) {
            const eventid = component.get('traits').where({ name: 'eventid' })[0];
            if (!eventid) return;
            const optionsList = [{ id: '', name: ' ' }];
            const events = wrapper.find('.DDBEvent') || [];
            events.forEach((comp) => {
                const attr = comp.getAttributes();
                if (attr.eventtype === 'onload') {
                    optionsList.push({ id: attr.uniqueid, name: attr.func });
                }
            });
            eventid.set('options', optionsList);
        } else if (component.is('ButtonComponent')) {
            const eventid = component.get('traits').where({ name: 'eventid' })[0];
            if (!eventid) return;
            const optionsList = [{ id: '', name: ' ' }];
            const events = wrapper.find('.DDBEvent') || [];
            events.forEach((comp) => {
                const attr = comp.getAttributes();
                if (attr.eventtype === 'onclick') {
                    optionsList.push({ id: attr.uniqueid, name: attr.func });
                }
            });
            eventid.set('options', optionsList);
        } else if (
            component.is('ControlAdvFindComponent') ||
            component.is('ControlAdvFindResultComponent') ||
            component.is('ControlUploadComponent') ||
            component.is('ControlAdvFindAndResultComponent') ||
            component.is('ControlMultiselectLookupComponent')
        ) {
            const parameters = wrapper.find('.DDBParameter') || [];
            const safeStringOptions = [];
            const booleanOptions = [];
            const integerOptions = [];
            parameters.forEach((comp) => {
                const attr = comp.getAttributes();
                if (attr.parametertype === 'SafeString') safeStringOptions.push({ id: attr.logicalname, name: attr.logicalname });
                if (attr.parametertype === 'Boolean') booleanOptions.push({ id: attr.logicalname, name: attr.logicalname });
                if (attr.parametertype === 'Integer') integerOptions.push({ id: attr.logicalname, name: attr.logicalname });
            });
            const setTraitOptions = (name, optsList) => {
                component.get('traits').where({ name })[0]?.set('options', optsList);
            };
            [
                'para_fetchxml',
                'para_entitylogicalname',
                'para_validationerrormessage',
                'para_layout_xml',
                'para_selected_records',
                'para_attachment_file_name',
                'para_targetentities',
                'para_selectedentities',
                'para_isdisabled',
                'para_disablemru',
            ].forEach((name) => setTraitOptions(name, safeStringOptions));
            setTraitOptions('para_isvalid', booleanOptions);
            setTraitOptions('para_uploaded_file_size', integerOptions);
        } else if (component.is('ControlEntityOptionSetComponent')) {
            const parameters = wrapper.find('.DDBParameter') || [];
            const safeStringOptions = [];
            parameters.forEach((comp) => {
                const attr = comp.getAttributes();
                if (attr.parametertype === 'SafeString') {
                    safeStringOptions.push({ id: attr.logicalname, name: attr.logicalname });
                }
            });
            component.get('traits').where({ name: 'para_entitylogicalname' })[0]?.set('options', safeStringOptions);
        } else if (component.is('wrapper')) {
            component.set('badgable', false);
        }
    });
};

export { regenerateClonedIds };