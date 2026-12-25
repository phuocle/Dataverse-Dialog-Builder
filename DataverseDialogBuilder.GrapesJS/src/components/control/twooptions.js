import { v4 as uuidv4 } from 'uuid';
import Helper from '../../helper';
import * as Const from '../../const';
import * as GUID from '../../guid';
import * as Crm from '../../crm';

export default (editor, options) => {
    return {
        type: 'ControlTwoOptionsComponent',
        methods: {
            isComponent: (el) => {
                if (el && el.classList && el.classList.contains('DDBControlTwoOptions')) {
                    return { type: 'ControlTwoOptionsComponent' };
                }
                return false;
            },
            model: {
                defaults: {
                    name: 'TwoOptions',
                    classes: ['DDBControlTwoOptions'],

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
                            value: 'TwoOptions'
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
                            type: 'select',
                            name: 'twooptionstype',
                            label: 'TwoOptions Type (*)',
                            options: [
                                { id: 'Dropdown', name: 'Dropdown' },
                                { id: 'Checkbox', name: 'Checkbox' },
                                { id: 'Toggle', name: 'Toggle' }
                            ],
                        },
                        {
                            type: 'text-readonly',
                            name: 'entitylogicalname01',
                            attributes: {
                                style: Const.DisplayNone
                            }
                        },
                        {
                            type: 'button',
                            name: 'button_entitylogicalname01',
                            label: 'Local Entity Logical Name (*)',
                            text: 'Select Local Entity Logical Name',
                            full: true,
                            command: 'trait_button_select_entity_01'
                        },
                        {
                            type: 'select',
                            name: 'optionsetname',
                            label: 'Logical OptionSet (*)',
                        },
                        {
                            type: 'select',
                            name: 'default',
                            label: 'Default Value (*)',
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
                    model.listenTo(model, 'change:attributes:logicalname', model.changedTwoOptions);
                    model.listenTo(model, 'change:attributes:label', model.changedTwoOptions);
                    model.listenTo(model, 'change:attributes:twooptionstype', model.changedTwoOptions);
                    model.listenTo(model, 'change:attributes:default', model.changedTwoOptions);
                    model.listenTo(model, 'change:attributes:required', model.changedTwoOptions);
                    model.listenTo(model, 'change:attributes:disabled', model.changedTwoOptions);
                    model.listenTo(model, 'change:attributes:visible', model.changedTwoOptions);
                    model.listenTo(model, 'change:attributes:entitylogicalname01', model.changedOptionSetLocalEntity);
                    model.listenTo(model, 'change:attributes:optionsetname', model.changedOptionSetLocalValue);
                    model.changedTwoOptions();
                },
                async changedOptionSetLocalValue() {
                    const model = this;
                    const options = await Crm.GetLocalTwoOptionSetValue(
                        model.getTrait('entitylogicalname01')?.getValue(),
                        model.getTrait('optionsetname')?.getValue()
                    );
                    model.getTrait('default')?.set('options', options);
                    model?.view?.render();
                },
                changedTwoOptions() {
                    this?.view?.render();
                },
                async changedOptionSetLocalEntity() {
                    const model = this;
                    const entityVal = model.getTrait('entitylogicalname01')?.getValue();
                    const options = await Crm.GetLocalTwoOptionSet(entityVal);
                    model.getTrait('optionsetname')?.set('options', options);
                    const btnTrait = model.getTrait('button_entitylogicalname01');
                    if (btnTrait?.attributes) btnTrait.attributes.text = model.getAttributes().entitylogicalname01;
                    model?.view?.render();
                },
                getClassId() {
                    const model = this;
                    const attr = model.getAttributes();
                    if (attr.twooptionstype === 'Dropdown') return GUID.TWOOPTIONS_DROPDOWN;
                    if (attr.twooptionstype === 'Checkbox') return GUID.TWOOPTIONS_CHECKBOX;
                    if (attr.twooptionstype === 'Toggle') return GUID.TWOOPTIONS_CHECKBOX;
                    return '???';
                },
                toFormXml() {
                    const model = this;
                    const attr = model.getAttributes();
                    const nameText = `<OptionSetName>${Helper.escapeXml(Helper.toString(attr.optionsetname))}</OptionSetName>`;
                    const defaultValueText = !Helper.isEmpty(attr.default) ? `<DefaultValue>${Helper.escapeXml(Helper.toString(attr.default))}</DefaultValue>` : '';
                    return `
<row>
    <cell id='{${Helper.toGuidWithDefaultNewGuid(attr.id)}}' visible='${Helper.toTrueFalse(attr.visible)}'>
        <labels>
            <label description='${Helper.escapeXml(Helper.UndefinedToEmpty(attr.label))}' languagecode='${Helper.getLanguageCode(editor)}' />
        </labels>
        <control uniqueid='{${Helper.toGuidWithDefaultNewGuid(attr.uniqueid)}}' id='${Helper.escapeXml(Helper.toString(attr.logicalname))}' classid='${model.getClassId()}' isrequired='${Helper.toTrueFalse(attr.required)}' disabled='${Helper.toTrueFalse(attr.disabled)}' isunbound='true'>
            <parameters>
                ${nameText}
                ${defaultValueText}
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
                    const errorClass = Helper.isEmpty(attr.logicalname?.toLowerCase()) || Helper.isEmpty(attr.default) || Helper.isEmpty(attr.optionsetname?.toLowerCase()) ? 'BackgroundRed' : '';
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
                            compEl.textContent = `${attr.twooptionstype?.toUpperCase() ?? '???'}`;
                        }
                    });
                    return this;
                },
            },
        },
    };
};
