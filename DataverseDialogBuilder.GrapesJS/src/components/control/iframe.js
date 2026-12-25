import Helper from '../../helper';
import * as GUID from '../../guid';
import {
    baseControlTraits,
    labelTrait,
    rowsTrait,
    checkboxTrait,
    visibleTrait,
    buildControlRowXml,
    createControlComponent,
} from './baseControl';

export default (editor) => createControlComponent(editor, {
    type: 'ControlIframeComponent',
    className: 'DDBControlIframe',
    name: 'Iframe',
    traits: [
        ...baseControlTraits('Iframe'),
        labelTrait(),
        rowsTrait('5'),
        { type: 'text', name: 'url', label: 'URL' },
        checkboxTrait('parameters', 'Pass Parameters', '0'),
        checkboxTrait('security', 'Security', '0'),
        checkboxTrait('scrolling', 'Scrolling', '0'),
        checkboxTrait('border', 'Border', '0'),
        checkboxTrait('mobile', 'Show On Mobile Client', '0'),
        visibleTrait(),
    ],
    watchAttrs: ['logicalname', 'label', 'url', 'visible', 'rows'],
    changeHandlerName: 'changedIframe',
    toFormXml: (attr) => buildControlRowXml(editor, attr, {
        classid: GUID.IFRAME,
        rowspan: Helper.toNumberWithDefault(attr.rows, 1),
        parameters: `
            <Url>${Helper.escapeXml(Helper.toString(attr.url))}</Url>
            <PassParameters>${Helper.toTrueFalse(attr.parameters)}</PassParameters>
            <Security>${Helper.toTrueFalse(attr.security)}</Security>
            <Scrolling>${Helper.toTrueFalse(attr.scrolling)}</Scrolling>
            <Border>${Helper.toTrueFalse(attr.border)}</Border>
            <ShowOnMobileClient>${Helper.toTrueFalse(attr.mobile)}</ShowOnMobileClient>
        `,
        addExtraRows: true,
    }),
    render: {
        isError: (attr) => Helper.isEmpty(attr.logicalname?.toLowerCase()) || Helper.isEmpty(attr.rows) || Helper.isEmpty(attr.url),
        controlText: (attr) => `IFRAME (${attr.rows ?? ''} rows)`,
        useRowsClass: true,
    },
});
