import Helper from '../../helper';
import * as GUID from '../../guid';
import {
    baseControlTraits,
    labelTrait,
    paramSelectTrait,
    visibleTrait,
    buildControlRowXml,
    createControlComponent,
} from './baseControl';

export default (editor) => createControlComponent(editor, {
    type: 'ControlMultiselectLookupComponent',
    className: 'DDBControlMultiselectLookup',
    name: 'Multiselect Lookup',
    traits: [
        ...baseControlTraits('Multiselect Lookup'),
        labelTrait(),
        paramSelectTrait('para_targetentities', 'Parameter Target Entities (SafeString) (*)'),
        paramSelectTrait('para_isdisabled', 'Parameter Is Disabled (SafeString) (*)'),
        paramSelectTrait('para_disablemru', 'Parameter Disable Mru (SafeString) (*)'),
        paramSelectTrait('para_selectedentities', 'Parameter Selected Entities (SafeString) (*)'),
        visibleTrait(),
    ],
    watchAttrs: ['logicalname', 'label', 'visible', 'para_targetentities', 'para_selectedentities', 'para_isdisabled', 'para_disablemru'],
    changeHandlerName: 'changedMultiselectLookup',
    toFormXml: (attr) => buildControlRowXml(editor, attr, {
        classid: GUID.PLACE_HOLDER_CONTROL,
        controlAttrs: `disabled='false'`,
        parameters: '<MaxLength>8388608</MaxLength><Format>SingleLineOfText</Format>',
    }),
    render: {
        isError: (attr) => Helper.isEmpty(attr.logicalname?.toLowerCase()) || Helper.isEmpty(attr.para_targetentities) || Helper.isEmpty(attr.para_selectedentities) || Helper.isEmpty(attr.para_isdisabled) || Helper.isEmpty(attr.para_disablemru),
        controlText: 'MULTISELECT LOOKUP',
    },
});
