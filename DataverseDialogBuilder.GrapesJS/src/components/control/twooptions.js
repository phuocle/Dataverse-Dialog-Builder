import Helper from '../../helper';
import * as GUID from '../../guid';
import * as Crm from '../../crm';
import {
    baseControlTraits,
    labelTrait,
    hiddenTrait,
    buttonTrait,
    standardFlagTraits,
    ensureControlIds,
    listenAttributes,
    setTraitText,
    buildControlRowXml,
    createControlComponent,
} from './baseControl';

const CLASS_IDS = {
    Dropdown: GUID.TWOOPTIONS_DROPDOWN,
    Checkbox: GUID.TWOOPTIONS_CHECKBOX,
    Toggle: GUID.TWOOPTIONS_CHECKBOX,
};

export default (editor) => createControlComponent(editor, {
    type: 'ControlTwoOptionsComponent',
    className: 'DDBControlTwoOptions',
    name: 'TwoOptions',
    supportPcf: true,
    traits: [
        ...baseControlTraits('TwoOptions'),
        labelTrait(),
        {
            type: 'select',
            name: 'twooptionstype',
            label: 'TwoOptions Type (*)',
            options: [
                { id: 'Dropdown', name: 'Dropdown' },
                { id: 'Checkbox', name: 'Checkbox' },
                { id: 'Toggle', name: 'Toggle' },
            ],
        },
        hiddenTrait('entitylogicalname01'),
        buttonTrait('button_entitylogicalname01', 'Local Entity Logical Name (*)', 'Select Local Entity Logical Name', 'trait_button_select_entity_01'),
        { type: 'select', name: 'optionsetname', label: 'Logical OptionSet (*)' },
        { type: 'select', name: 'default', label: 'Default Value (*)' },
        ...standardFlagTraits(),
    ],
    async init() {
        ensureControlIds(this);
        listenAttributes(this, ['logicalname', 'label', 'twooptionstype', 'default', 'required', 'disabled', 'visible'], this.changedTwoOptions);
        this.listenTo(this, 'change:attributes:entitylogicalname01', this.changedOptionSetLocalEntity);
        this.listenTo(this, 'change:attributes:optionsetname', this.changedOptionSetLocalValue);
        this.changedTwoOptions();
    },
    methods: {
        changedTwoOptions() {
            this?.view?.render();
        },
        async changedOptionSetLocalValue() {
            const options = await Crm.GetLocalTwoOptionSetValue(
                this.getTrait('entitylogicalname01')?.getValue(),
                this.getTrait('optionsetname')?.getValue()
            );
            this.getTrait('default')?.set('options', options);
            this?.view?.render();
        },
        async changedOptionSetLocalEntity() {
            const options = await Crm.GetLocalTwoOptionSet(this.getTrait('entitylogicalname01')?.getValue());
            this.getTrait('optionsetname')?.set('options', options);
            setTraitText(this, 'button_entitylogicalname01', this.getAttributes().entitylogicalname01);
            this?.view?.render();
        },
        getClassId() {
            return CLASS_IDS[this.getAttributes().twooptionstype] || '???';
        },
    },
    toFormXml(attr, model) {
        const nameText = `<OptionSetName>${Helper.escapeXml(Helper.toString(attr.optionsetname))}</OptionSetName>`;
        const defaultValueText = !Helper.isEmpty(attr.default) ? `<DefaultValue>${Helper.escapeXml(Helper.toString(attr.default))}</DefaultValue>` : '';
        return buildControlRowXml(editor, attr, {
            classid: model.getClassId(),
            controlAttrs: `isrequired='${Helper.toTrueFalse(attr.required)}' disabled='${Helper.toTrueFalse(attr.disabled)}'`,
            parameters: `${nameText}${defaultValueText}`,
        });
    },
    render: {
        isError: (attr) => Helper.isEmpty(attr.logicalname?.toLowerCase()) || Helper.isEmpty(attr.default) || Helper.isEmpty(attr.optionsetname?.toLowerCase()),
        showFlags: true,
        controlText: (attr) => attr.twooptionstype?.toUpperCase() ?? '???',
    },
});
