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
    type: 'ControlAdvFindResultComponent',
    className: 'DDBControlAdvFindResult',
    name: 'Advanced Find Result',
    traits: [
        ...baseControlTraits('Advanced Find Result'),
        paramSelectTrait('para_fetchxml', 'Parameter FetchXml (SafeString) (*)'),
        paramSelectTrait('para_entitylogicalname', 'Parameter Entity Logical Name (SafeString) (*)'),
        paramSelectTrait('para_layout_xml', 'Parameter Layout Xml (SafeString) (*)'),
        paramSelectTrait('para_selected_records', 'Parameter Selected Records (SafeString) (*)'),
        rowsTrait('5'),
        visibleTrait(),
    ],
    watchAttrs: ['logicalname', 'visible', 'para_fetchxml', 'para_entitylogicalname', 'para_layout_xml', 'para_selected_records', 'rows'],
    changeHandlerName: 'changedAdvFindResult',
    toFormXml: (attr) => buildControlRowXml(editor, attr, {
        classid: GUID.PLACE_HOLDER_CONTROL,
        label: '',
        rowspan: attr.rows,
        auto: true,
        controlAttrs: `disabled='false'`,
        parameters: '<MaxLength>8388608</MaxLength><Format>SingleLineOfText</Format>',
        addExtraRows: true,
    }),
    render: {
        isError: (attr) => Helper.isEmpty(attr.logicalname?.toLowerCase()) || Helper.isEmpty(attr.para_fetchxml) || Helper.isEmpty(attr.para_entitylogicalname) || Helper.isEmpty(attr.para_layout_xml) || Helper.isEmpty(attr.para_selected_records) || Helper.isEmpty(attr.rows),
        fixedLabel: 'ADVANCED FIND RESULT',
        controlText: (attr) => `ADVANCED FIND RESULT (${attr.rows ?? ''} rows)`,
        useRowsClass: true,
    },
});
