import Helper from '../../helper';
import * as GUID from '../../guid';
import {
    baseControlTraits,
    labelTrait,
    standardFlagTraits,
    buildControlRowXml,
    createControlComponent,
} from './baseControl';

const CLASS_IDS = {
    WholeNumber: GUID.NUMBER_WHOLE_NUMBER,
    DecimalNumber: GUID.NUMBER_DECIMAL_NUMBER,
    FloatingPointNumber: GUID.NUMBER_FLOATING_POINT_NUMBER,
    Currency: GUID.NUMBER_CURRENCY,
};

export default (editor) => createControlComponent(editor, {
    type: 'ControlNumberComponent',
    className: 'DDBControlNumber',
    name: 'Number',
    supportPcf: true,
    traits: [
        ...baseControlTraits('Number'),
        labelTrait(),
        {
            type: 'select',
            name: 'numbertype',
            label: 'Number Type (*)',
            options: [
                { id: 'WholeNumber', name: 'Whole Number' },
                { id: 'DecimalNumber', name: 'Decimal Number' },
                { id: 'FloatingPointNumber', name: 'Floating Point Number' },
                { id: 'Currency', name: 'Currency' },
            ],
        },
        { type: 'number', name: 'minvalue', label: 'Min Value (*)' },
        { type: 'number', name: 'maxvalue', label: 'Max Value (*)' },
        { type: 'number', name: 'precision', label: 'Precision (*)', default: '0' },
        ...standardFlagTraits(),
    ],
    watchAttrs: ['logicalname', 'label', 'numbertype', 'required', 'disabled', 'minvalue', 'maxvalue', 'precision', 'visible'],
    changeHandlerName: 'changedNumber',
    methods: {
        getClassId() {
            return CLASS_IDS[this.getAttributes().numbertype] || '???';
        },
    },
    toFormXml(attr, model) {
        const precisionText = attr.numbertype !== 'WholeNumber' ? `<Precision>${attr.precision}</Precision>` : '';
        return buildControlRowXml(editor, attr, {
            classid: model.getClassId(),
            controlAttrs: `isrequired='${Helper.toTrueFalse(attr.required)}' disabled='${Helper.toTrueFalse(attr.disabled)}'`,
            parameters: `<MinValue>${attr.minvalue}</MinValue><MaxValue>${attr.maxvalue}</MaxValue>${precisionText}`,
        });
    },
    render: {
        isError: (attr) => Helper.isEmpty(attr.logicalname?.toLowerCase()) || Helper.isEmpty(attr.minvalue) || Helper.isEmpty(attr.maxvalue) || Helper.isEmpty(attr.precision),
        controlText: (attr) => attr.numbertype?.toUpperCase() ?? '???',
        showFlags: true,
    },
});
