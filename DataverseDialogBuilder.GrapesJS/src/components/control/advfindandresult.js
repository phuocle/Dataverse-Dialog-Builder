import Helper from '../../helper';
import * as GUID from '../../guid';
import {
    baseControlTraits,
    paramSelectTrait,
    rowsTrait,
    visibleTrait,
    buildControlRowXml,
    createControlComponent,
} from './baseControl';

export default (editor) => createControlComponent(editor, {
    type: 'ControlAdvFindAndResultComponent',
    className: 'DDBControlAdvFindAndResult',
    name: 'Advanced Find And Result',
    traits: [
        ...baseControlTraits('Advanced Find And Result'),
        paramSelectTrait('para_fetchxml', 'Parameter FetchXml (SafeString) (*)'),
        paramSelectTrait('para_entitylogicalname', 'Parameter Entity Logical Name (SafeString) (*)'),
        rowsTrait('5'),
        visibleTrait(),
    ],
    watchAttrs: ['logicalname', 'visible', 'para_fetchxml', 'para_entitylogicalname', 'rows'],
    changeHandlerName: 'changedAdvFindAndResult',
    toFormXml: (attr) => buildControlRowXml(editor, attr, {
        classid: GUID.PLACE_HOLDER_CONTROL,
        label: '',
        rowspan: attr.rows,
        controlAttrs: `disabled='false'`,
        addExtraRows: true,
    }),
    render: {
        isError: (attr) => Helper.isEmpty(attr.logicalname?.toLowerCase()) || Helper.isEmpty(attr.para_fetchxml) || Helper.isEmpty(attr.para_entitylogicalname) || Helper.isEmpty(attr.rows),
        fixedLabel: 'ADVANCED FIND AND RESULT',
        controlText: 'ADVANCED FIND AND RESULT',
        useRowsClass: true,
    },
});
