import { v4 as uuidv4 } from 'uuid';
import Helper from '../../helper';
import * as Const from '../../const';
import * as GUID from '../../guid';
import * as Crm from '../../crm';
import { setTraitText } from './baseControl';

export default (editor, options) => {
    return {
        type: 'ControlLookupComponent',
        methods: {
            isComponent: (el) => {
                if (el && el.classList && el.classList.contains('DDBControlLookup')) {
                    return { type: 'ControlLookupComponent' };
                }
                return false;
            },
            model: {
                defaults: {
                    name: 'Lookup',
                    classes: ['DDBControlLookup'],

                    copyable: true,
                    badgable: false,
                    highlightable: false,
                    hoverable: false,

                    draggable: '.DDBSection',
                    droppable: false,
                    traits: [
                        {
                            type: 'text-readonly',
                            name: 'id',
                            label: 'Id',
                            attributes: {
                                style: Const.DisplayNone
                            }
                        },
                        {
                            type: 'text-readonly',
                            name: 'uniqueid',
                            label: 'UniqueId',
                            attributes: {
                                style: Const.DisplayNone
                            }
                        },
                        {
                            type: 'text-readonly',
                            name: 'type',
                            label: 'Type',
                            value: 'Lookup'
                        },
                        {
                            type: 'text',
                            name: 'logicalname',
                            label: 'Logical Name (*)',
                            attributes: {
                                id: "DDBLowercase"
                            }
                        },
                        {
                            type: 'text',
                            name: 'label',
                            label: 'Label',
                            default: '???'
                        },

                        {
                            type: 'text-readonly',
                            name: 'entitylogicalname01',
                            label: 'Entity Logical Name 01 (*)',
                            attributes: {
                                style: Const.DisplayNone
                            }
                        },
                        {
                            type: 'button',
                            name: 'button_entitylogicalname01',
                            label: 'Entity Logical Name 01 (*)',
                            text: '&nbsp;',
                            full: true,
                            command: 'trait_button_select_entity_01'
                        },
                        {
                            type: 'text-readonly',
                            name: 'viewid01',
                            label: 'View Id 01 (*)',
                            attributes: {
                                style: Const.DisplayNone
                            }
                        },
                        {
                            type: 'button',
                            name: 'button_viewid01',
                            text: '&nbsp;',
                            label: 'View 01 (*)',
                            full: true,
                            command: 'trait_button_select_viewid_01'
                        },

                        {
                            type: 'text-readonly',
                            name: 'entitylogicalname02',
                            label: 'Entity Logical Name 02 (*)',
                            attributes: {
                                style: Const.DisplayNone
                            }
                        },
                        {
                            type: 'button',
                            name: 'button_entitylogicalname02',
                            label: 'Entity Logical Name 02 (*)',
                            text: '&nbsp;',
                            full: true,
                            command: 'trait_button_select_entity_02'
                        },
                        {
                            type: 'text-readonly',
                            name: 'viewid02',
                            label: 'View Id 02 (*)',
                            attributes: {
                                style: Const.DisplayNone
                            }
                        },
                        {
                            type: 'button',
                            name: 'button_viewid02',
                            text: '&nbsp;',
                            label: 'View 02 (*)',
                            full: true,
                            command: 'trait_button_select_viewid_02'
                        },

                        {
                            type: 'text-readonly',
                            name: 'entitylogicalname03',
                            label: 'Entity Logical Name 03 (*)',
                            attributes: {
                                style: Const.DisplayNone
                            }
                        },
                        {
                            type: 'button',
                            name: 'button_entitylogicalname03',
                            label: 'Entity Logical Name 03 (*)',
                            text: '&nbsp;',
                            full: true,
                            command: 'trait_button_select_entity_03'
                        },
                        {
                            type: 'text-readonly',
                            name: 'viewid03',
                            label: 'View Id 03 (*)',
                            attributes: {
                                style: Const.DisplayNone
                            }
                        },
                        {
                            type: 'button',
                            name: 'button_viewid03',
                            text: '&nbsp;',
                            label: 'View 03 (*)',
                            full: true,
                            command: 'trait_button_select_viewid_03'
                        },

                        {
                            type: 'text-readonly',
                            name: 'entitylogicalname04',
                            label: 'Entity Logical Name 04 (*)',
                            attributes: {
                                style: Const.DisplayNone
                            }
                        },
                        {
                            type: 'button',
                            name: 'button_entitylogicalname04',
                            label: 'Entity Logical Name 04 (*)',
                            text: '&nbsp;',
                            full: true,
                            command: 'trait_button_select_entity_04'
                        },
                        {
                            type: 'text-readonly',
                            name: 'viewid04',
                            label: 'View Id 04 (*)',
                            attributes: {
                                style: Const.DisplayNone
                            }
                        },
                        {
                            type: 'button',
                            name: 'button_viewid04',
                            text: '&nbsp;',
                            label: 'View 04 (*)',
                            full: true,
                            command: 'trait_button_select_viewid_04'
                        },

                        {
                            type: 'text-readonly',
                            name: 'entitylogicalname05',
                            label: 'Entity Logical Name 05 (*)',
                            attributes: {
                                style: Const.DisplayNone
                            }
                        },
                        {
                            type: 'button',
                            name: 'button_entitylogicalname05',
                            label: 'Entity Logical Name 05 (*)',
                            text: '&nbsp;',
                            full: true,
                            command: 'trait_button_select_entity_05'
                        },
                        {
                            type: 'text-readonly',
                            name: 'viewid05',
                            label: 'View Id 05 (*)',
                            attributes: {
                                style: Const.DisplayNone
                            }
                        },
                        {
                            type: 'button',
                            name: 'button_viewid05',
                            text: '&nbsp;',
                            label: 'View 05 (*)',
                            full: true,
                            command: 'trait_button_select_viewid_05'
                        },
                        {
                            type: 'checkbox',
                            name: 'disableviewpicker',
                            label: 'Disable View Picker',
                            valueTrue: '1',
                            valueFalse: '0',
                            default: '0'
                        },
                        {
                            type: 'checkbox',
                            name: 'disablequickfind',
                            label: 'Disable Quick Find',
                            valueTrue: '1',
                            valueFalse: '0',
                            default: '0'
                        },
                        {
                            type: 'checkbox',
                            name: 'disablemru',
                            label: 'Disable Mru',
                            valueTrue: '1',
                            valueFalse: '0',
                            default: '1'
                        },
                        {
                            type: 'checkbox',
                            name: 'autoresolve',
                            label: 'Auto Resolve',
                            valueTrue: '1',
                            valueFalse: '0',
                            default: '1'
                        },
                        {
                            type: 'checkbox',
                            name: 'usemainformdialogforcreate',
                            label: 'Use Main Form Dialog For Create',
                            valueTrue: '1',
                            valueFalse: '0',
                            default: '1'
                        },
                        {
                            type: 'checkbox',
                            name: 'usemainformdialogforedit',
                            label: 'Use Main Form Dialog For Edit',
                            valueTrue: '1',
                            valueFalse: '0',
                            default: '1'
                        },

                        {
                            type: 'checkbox',
                            name: 'required',
                            label: 'Required',
                            valueTrue: '1',
                            valueFalse: '0',
                            default: '0'
                        },
                        {
                            type: 'checkbox',
                            name: 'disabled',
                            label: 'Disabled',
                            valueTrue: '1',
                            valueFalse: '0',
                            default: '0'
                        },
                        {
                            type: 'checkbox',
                            name: 'visible',
                            label: 'Visible',
                            valueTrue: '1',
                            valueFalse: '0',
                            default: '1'
                        }
                    ],
                },
                async init() {
                    const model = this;
                    const attr = model.getAttributes();
                    if (Helper.isEmpty(attr.id)) {
                        model.addAttributes({
                            id: uuidv4().toUpperCase(),
                            uniqueid: uuidv4().toUpperCase(),
                        });
                    }
                    model.listenTo(model, 'change:attributes:logicalname', model.renderLookup);
                    model.listenTo(model, 'change:attributes:label', model.renderLookup);
                    model.listenTo(model, 'change:attributes:required', model.renderLookup);
                    model.listenTo(model, 'change:attributes:disabled', model.renderLookup);
                    model.listenTo(model, 'change:attributes:visible', model.renderLookup);
                    for (let i = 1; i <= 5; i++) {
                        model.listenTo(model, `change:attributes:entitylogicalname0${i}`, model.changedLookup);
                        model.listenTo(model, `change:attributes:viewid0${i}`, model.changedLookup);
                    }
                    model.changedLookup();
                },
                renderLookup() {
                    this?.view?.render();
                },
                async getViewNames(entityLogicalName, viewidCsv) {
                    if (Helper.isEmpty(entityLogicalName) || Helper.isEmpty(viewidCsv)) return '';
                    const viewids = String(viewidCsv).split(',').filter(Boolean);
                    if (viewids.length === 0) return '';
                    const names = await Promise.all(viewids.map((id) => Crm.GetViewName(entityLogicalName, id)));
                    return names.join(',');
                },
                async changedLookup() {
                    const model = this;
                    const attr = model.getAttributes();
                    const tasks = [];
                    for (let i = 1; i <= 5; i++) {
                        const entity = attr[`entitylogicalname0${i}`];
                        const viewid = attr[`viewid0${i}`];
                        if (!Helper.isEmpty(entity)) {
                            setTraitText(model, `button_entitylogicalname0${i}`, entity);
                            if (!Helper.isEmpty(viewid)) {
                                tasks.push(
                                    this.getViewNames(entity, viewid).then((names) => {
                                        if (names) setTraitText(model, `button_viewid0${i}`, names);
                                    })
                                );
                            }
                        }
                    }
                    await Promise.all(tasks);
                    model?.view?.render();
                },
                getViewIds(model) {
                    const attr = model.getAttributes();
                    return `<AvailableViewIds>${Helper.escapeXml(Helper.toString(attr.viewid01))}</AvailableViewIds>`;
                },
                toFormXml() {
                    const model = this;
                    const attr = model.getAttributes();
                    let parameters = '';
                    for (let i = 1; i <= 5; i++) {
                        const entity = attr[`entitylogicalname0${i}`];
                        const viewid = attr[`viewid0${i}`];
                        if (!Helper.isEmpty(entity)) {
                            const defaultView = !Helper.isEmpty(viewid)
                                ? `<DefaultViewId>${Helper.escapeXml(String(viewid).split(',')[0])}</DefaultViewId>`
                                : '';
                            parameters += `
                            <TargetEntity>
                                  ${defaultView}
                                  <EntityLogicalName>${Helper.escapeXml(Helper.toString(entity))}</EntityLogicalName>
                            </TargetEntity>`;
                        }
                    }
                    return `
<row>
    <cell id='{${Helper.toGuidWithDefaultNewGuid(attr.id)}}' visible='${Helper.toTrueFalse(attr.visible)}'>
        <labels>
            <label description='${Helper.escapeXml(Helper.UndefinedToEmpty(attr.label))}' languagecode='${Helper.getLanguageCode(editor)}' />
        </labels>
        <control uniqueid='{${Helper.toGuidWithDefaultNewGuid(attr.uniqueid)}}' id='${Helper.escapeXml(Helper.toString(attr.logicalname))}' classid='${GUID.LOOKUP}' isrequired='${Helper.toTrueFalse(attr.required)}' disabled='${Helper.toTrueFalse(attr.disabled)}' isunbound='true'>
            <parameters>
                <TargetEntities>
                    ${parameters}
                </TargetEntities>
                <DisableViewPicker>${Helper.toTrueFalse(attr.disableviewpicker)}</DisableViewPicker>
                <DisableQuickFind>${Helper.toTrueFalse(attr.disablequickfind)}</DisableQuickFind>
                <DisableMru>${Helper.toTrueFalse(attr.disablemru)}</DisableMru>
                <AutoResolve>${Helper.toTrueFalse(attr.autoresolve)}</AutoResolve>
                <useMainFormDialogForCreate>${Helper.toTrueFalse(attr.usemainformdialogforcreate)}</useMainFormDialogForCreate>
                <useMainFormDialogForEdit>${Helper.toTrueFalse(attr.usemainformdialogforedit)}</useMainFormDialogForEdit>
                ${this.getViewIds(model)}
            </parameters>
        </control>
    </cell>
</row>
`;
                },
            },
            view: {
                onRender({ model }) {
                    const attr = model.getAttributes();
                    const errorClass = Helper.isEmpty(attr.logicalname?.toLowerCase()) || Helper.isEmpty(attr.entitylogicalname01?.toLowerCase()) || Helper.isEmpty(attr.viewid01) ? 'BackgroundRed' : '';
                    const visibleClass = attr.visible !== '1' ? 'Visibled' : '';
                    const requiredText = attr.required === '1' ? Const.Required : '';
                    const disabledIcon = attr.disabled === '1' ? Const.IconLock : '';
                    model.onAll((comp) => {
                        const compEl = comp.view?.el;
                        if (!compEl) return;
                        if (compEl.classList.contains('DDBControlLabel')) {
                            comp.setClass(`DDBControlLabel ${errorClass} ${visibleClass}`);
                            compEl.innerHTML = `${disabledIcon} ${Helper.escapeHtml(attr.label ?? '')} ${requiredText} ${Helper.ShowHideLogicalName(editor, attr.logicalname)}`;
                        }
                        if (compEl.classList.contains('DDBControlControl')) {
                            const entities = [];
                            for (let i = 1; i <= 5; i++) {
                                const entity = attr[`entitylogicalname0${i}`];
                                if (!Helper.isEmpty(entity)) entities.push(String(entity).toLowerCase());
                            }
                            const logicalnameText = entities.length > 0 ? ` ${entities.join(', ')}` : '';
                            compEl.textContent = `LOOKUP ${logicalnameText}`;
                        }
                    });
                    return this;
                },
            },
        },
    };
};
