import { v4 as uuidv4 } from 'uuid';
import Helper from '../../helper';
import * as Const from '../../const';
import * as GUID from '../../guid';
import * as Crm from '../../crm';
import { buildRowsAdded, getViewIdsXml, getViewIdXml, resolveViewNames, setTraitText } from './baseControl';

export default (editor, options) => {
    return {
        type: 'ControlChartComponent',
        methods: {
            isComponent: (el) => {
                if (el && el.classList && el.classList.contains('DDBControlChart')) {
                    return { type: 'ControlChartComponent' };
                }
                return false;
            },
            model: {
                defaults: {
                    name: 'Chart',
                    classes: ['DDBControlChart'],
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
                            value: 'Chart'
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
                            name: 'entitylogicalname',
                            label: 'Entity Logical Name (*)',
                            attributes: {
                                style: Const.DisplayNone
                            }
                        },
                        {
                            type: 'button',
                            name: 'button_entitylogicalname',
                            label: 'Entity Logical Name(*)',
                            text: '&nbsp;',
                            full: true,
                            command: 'trait_button_select_entity'
                        },
                        {
                            type: 'text-readonly',
                            name: 'viewids',
                            label: 'ViewIds (*)',
                            attributes: {
                                style: Const.DisplayNone
                            }
                        },
                        {
                            type: 'button',
                            name: 'button_viewids',
                            text: '&nbsp;',
                            label: 'View(s) (*)',
                            full: true,
                            command: 'trait_button_select_viewids'
                        },
                        {
                            type: 'select',
                            name: 'visualizationid',
                            label: 'Visualization Id (*)',
                        },
                        {
                            type: 'checkbox',
                            name: 'viewpicker',
                            label: 'View Picker?',
                            valueTrue: '1',
                            valueFalse: '0',
                            default: '0'
                        },
                        {
                            type: 'checkbox',
                            name: 'chartpicker',
                            label: 'Chart Picker?',
                            valueTrue: '1',
                            valueFalse: '0',
                            default: '0'
                        },
                        {
                            type: 'number',
                            name: 'rows',
                            label: 'Rows (*)',
                            default: '5'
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
                    model.listenTo(model, 'change:attributes:logicalname', model.renderChart);
                    model.listenTo(model, 'change:attributes:label', model.renderChart);
                    model.listenTo(model, 'change:attributes:visualizationid', model.renderChart);
                    model.listenTo(model, 'change:attributes:rows', model.renderChart);
                    model.listenTo(model, 'change:attributes:visible', model.renderChart);
                    model.listenTo(model, 'change:attributes:entitylogicalname', model.changedChart);
                    model.listenTo(model, 'change:attributes:viewids', model.changedChart);
                    model.changedChart();
                },
                renderChart() {
                    this?.view?.render();
                },
                async changedChart() {
                    const model = this;
                    const attr = model.getAttributes();
                    if (!Helper.isEmpty(attr.entitylogicalname)) {
                        setTraitText(model, 'button_entitylogicalname', attr.entitylogicalname);
                        if (!Helper.isEmpty(attr.viewids)) {
                            const viewnames = await resolveViewNames(attr.entitylogicalname, attr.viewids);
                            if (viewnames) setTraitText(model, 'button_viewids', viewnames);
                        }
                        await model.changedChartEntityLogicalName();
                    }
                    model?.view?.render();
                },
                async changedChartEntityLogicalName() {
                    const model = this;
                    const attr = model.getAttributes();
                    if (!Helper.isEmpty(attr.entitylogicalname)) {
                        const options = await Crm.GetCharts(model.getTrait('entitylogicalname')?.getValue() ?? attr.entitylogicalname);
                        model.getTrait('visualizationid')?.set('options', options);
                    }
                },
                getViewIds(model) {
                    return getViewIdsXml(model.getAttributes().viewids);
                },
                getViewId(model) {
                    return getViewIdXml(model.getAttributes().viewids);
                },
                toFormXml() {
                    const model = this;
                    const attr = model.getAttributes();
                    const rowsAdded = buildRowsAdded(attr.rows);
                    return `
<row>
    <cell id='{${Helper.toGuidWithDefaultNewGuid(attr.id)}}' visible='${Helper.toTrueFalse(attr.visible)}' rowspan='${Helper.toNumberWithDefault(attr.rows, 1)}'>
        <labels>
            <label description='${Helper.escapeXml(Helper.UndefinedToEmpty(attr.label))}' languagecode='${Helper.getLanguageCode(editor)}' />
        </labels>
        <control uniqueid='{${Helper.toGuidWithDefaultNewGuid(attr.uniqueid)}}' id='${Helper.escapeXml(Helper.toString(attr.logicalname))}' classid='${GUID.SUBGRID_CHART}' isunbound='true'>
            <parameters>
                <AutoExpand>Fixed</AutoExpand>
                <ChartGridMode>Chart</ChartGridMode>
                <IsUserView>false</IsUserView>
                <IsUserChart>false</IsUserChart>
                <TargetEntityType>${Helper.escapeXml(Helper.toString(attr.entitylogicalname))}</TargetEntityType>
                ${this.getViewId(model)}
                ${this.getViewIds(model)}
                <VisualizationId>${Helper.escapeXml(Helper.toString(attr.visualizationid))}</VisualizationId>
                <EnableChartPicker>${Helper.toTrueFalse(attr.chartpicker)}</EnableChartPicker>
                <EnableViewPicker>${Helper.toTrueFalse(attr.viewpicker)}</EnableViewPicker>
            </parameters>
        </control>
    </cell>
</row>
${rowsAdded}
`;
                },
            },
            view: {
                onRender({ model }) {
                    const attr = model.getAttributes();
                    const errorClass = Helper.isEmpty(attr.logicalname?.toLowerCase()) || Helper.isEmpty(attr.entitylogicalname?.toLowerCase()) || Helper.isEmpty(attr.viewids) || Helper.isEmpty(attr.visualizationid) || Helper.isEmpty(attr.rows) ? 'BackgroundRed' : '';
                    const visibleClass = attr.visible !== '1' ? 'Visibled' : '';
                    const rowsClass = Helper.getRowsClass(attr.rows);
                    model.onAll((comp) => {
                        const compEl = comp.view?.el;
                        if (!compEl) return;
                        if (compEl.classList.contains('DDBControlLabel')) {
                            comp.setClass(`DDBControlLabel ${errorClass} ${visibleClass}`);
                            compEl.innerHTML = `${Helper.escapeHtml(attr.label ?? '')} ${Helper.ShowHideLogicalName(editor, attr.logicalname)}`;
                        }
                        if (compEl.classList.contains('DDBControlControl')) {
                            comp.setClass(`DDBControlControl ${rowsClass}`);
                            compEl.textContent = `CHART ${attr.entitylogicalname ?? ''} (${attr.rows ?? ''} rows)`;
                        }
                    });
                    return this;
                },
            },
        },
    };
};
