import Helper from '../../helper';
import * as GUID from '../../guid';
import * as Crm from '../../crm';
import {
    baseControlTraits,
    labelTrait,
    hiddenTrait,
    buttonTrait,
    checkboxTrait,
    standardFlagTraits,
    ensureControlIds,
    listenAttributes,
    setTraitText,
    buildControlRowXml,
    createControlComponent,
} from './baseControl';

const CLASS_IDS = {
    OptionSet: GUID.OPTIONSET_OPTIONSET,
    'MultiSelect OptionSet': GUID.OPTIONSET_MULTISELECT_OPTIONSET,
};

export default (editor) => createControlComponent(editor, {
    type: 'ControlOptionSetComponent',
    className: 'DDBControlOptionSet',
    name: 'OptionSet',
    supportPcf: true,
    traits: [
        ...baseControlTraits('OptionSet'),
        labelTrait(),
        {
            type: 'select',
            name: 'optionsettype',
            label: 'OptionSet Type (*)',
            options: [
                { id: 'OptionSet', name: 'OptionSet' },
                { id: 'MultiSelect OptionSet', name: 'MultiSelect OptionSet' },
            ],
        },
        checkboxTrait('dynamic', 'Dynamic', '1'),
        ...standardFlagTraits(),
    ],
    async init() {
        ensureControlIds(this);
        listenAttributes(this, ['logicalname', 'label', 'required', 'disabled', 'visible'], this.renderOptionSet);
        listenAttributes(this, ['optionsettype', 'dynamic'], this.changedOptionSet);
        this.listenTo(this, 'change:attributes:logicaltype', this.changedOptionSetLogicalType);
        this.listenTo(this, 'change:attributes:optionsetname', this.changedOptionSetValue);
        this.listenTo(this, 'change:attributes:entitylogicalname01', this.changedOptionSetLocalEntity);
        await this.changedOptionSet();
    },
    methods: {
        renderOptionSet() {
            this?.view?.render();
        },
        async changedOptionSet() {
            const attr = this.getAttributes();
            if (attr.dynamic === '1') {
                ['logicaltype', 'entitylogicalname01', 'button_entitylogicalname01', 'optionsetname', 'default']
                    .forEach((t) => this.removeTrait(t));
            } else if (attr.dynamic === '0') {
                this.addTrait({
                    type: 'select',
                    name: 'logicaltype',
                    label: 'Logical Type (*)',
                    options: [{ id: 0, name: 'Global' }, { id: 1, name: 'Local' }],
                }, { at: 7 });
                this.addTrait({ type: 'select', name: 'optionsetname', label: 'Logical OptionSet (*)' }, { at: 8 });
                if (attr.optionsettype === 'OptionSet') {
                    this.addTrait({ type: 'select', name: 'default', label: 'Default Value' }, { at: 9 });
                } else {
                    this.removeTrait('default');
                }
                await this.changedOptionSetLogicalType();
            }
            this?.view?.render();
        },
        async changedOptionSetLogicalType() {
            const logicalTypeVal = this.getTrait('logicaltype')?.getValue();
            if (!Helper.isEmpty(logicalTypeVal)) {
                if (Number(logicalTypeVal) === 0) {
                    this.removeTrait('entitylogicalname01');
                    this.removeTrait('button_entitylogicalname01');
                    const options = await Crm.GetGlobalOptionSet();
                    this.getTrait('optionsetname')?.set('options', options);
                } else if (Number(logicalTypeVal) === 1) {
                    this.addTrait(hiddenTrait('entitylogicalname01'), { at: 8 });
                    this.addTrait(buttonTrait('button_entitylogicalname01', 'Local Entity Logical Name (*)', 'Select Local Entity Logical Name', 'trait_button_select_entity_01'), { at: 9 });
                    const attr = this.getAttributes();
                    if (!Helper.isEmpty(attr.entitylogicalname01)) {
                        setTraitText(this, 'button_entitylogicalname01', attr.entitylogicalname01);
                        await this.changedOptionSetLocalEntity();
                    }
                }
                await this.changedOptionSetValue();
            }
        },
        async changedOptionSetLocalEntity() {
            const options = await Crm.GetLocalOptionSet(this.getTrait('entitylogicalname01')?.getValue());
            this.getTrait('optionsetname')?.set('options', options);
        },
        async changedOptionSetValue() {
            if (this.getTrait('optionsettype')?.getValue() === 'OptionSet') {
                const logicalTypeVal = this.getTrait('logicaltype')?.getValue();
                const options = Number(logicalTypeVal) === 0
                    ? await Crm.GetGlobalOptionSetValue(this.getTrait('optionsetname')?.getValue())
                    : await Crm.GetLocalOptionSetValue(this.getTrait('entitylogicalname01')?.getValue(), this.getTrait('optionsetname')?.getValue());
                this.getTrait('default')?.set('options', options);
                this?.view?.render();
            }
        },
        getClassId() {
            return CLASS_IDS[this.getAttributes().optionsettype] || '???';
        },
    },
    toFormXml(attr, model) {
        const nameText = Helper.isTrue(attr.dynamic)
            ? `<OptionSetId>${GUID.EMPTY}</OptionSetId>`
            : `<OptionSetName>${Helper.escapeXml(Helper.toString(attr.optionsetname))}</OptionSetName>`;
        const defaultValueText = !Helper.isEmpty(attr.default) && attr.default !== '-1' && Number(attr.default) !== -1
            ? `<DefaultValue>${Helper.escapeXml(Helper.toString(attr.default))}</DefaultValue>`
            : '';
        return buildControlRowXml(editor, attr, {
            classid: model.getClassId(),
            controlAttrs: `isrequired='${Helper.toTrueFalse(attr.required)}' disabled='${Helper.toTrueFalse(attr.disabled)}'`,
            parameters: `${nameText}${defaultValueText}`,
        });
    },
    render: {
        isError: (attr) => Helper.isEmpty(attr.logicalname?.toLowerCase()) || (attr.dynamic === '0' && Helper.isEmpty(attr.optionsetname?.toLowerCase())),
        showFlags: true,
        controlText: (attr) => `${attr.optionsettype?.toUpperCase() ?? '???'} ${attr.dynamic === '1' ? 'DYNAMIC' : ''}`.trim(),
    },
});
