import Helper from '../../helper';
import * as GUID from '../../guid';
import * as Crm from '../../crm';
import {
    baseControlTraits,
    labelTrait,
    hiddenTrait,
    buttonTrait,
    rowsTrait,
    checkboxTrait,
    visibleTrait,
    ensureControlIds,
    listenAttributes,
    getViewIdXml,
    getViewIdsXml,
    resolveViewNames,
    setTraitText,
    buildControlRowXml,
    createControlComponent,
} from './baseControl';

export default (editor) => createControlComponent(editor, {
    type: 'ControlChartComponent',
    className: 'DDBControlChart',
    name: 'Chart',
    traits: [
        ...baseControlTraits('Chart'),
        labelTrait(),
        hiddenTrait('entitylogicalname', 'Entity Logical Name (*)'),
        buttonTrait('button_entitylogicalname', 'Entity Logical Name (*)', 'Select Entity Logical Name', 'trait_button_select_entity'),
        hiddenTrait('viewids', 'Views (*)'),
        buttonTrait('button_viewids', 'Views (*)', 'Select Views', 'trait_button_select_viewids'),
        { type: 'select', name: 'visualizationid', label: 'Chart (*)' },
        rowsTrait('5'),
        checkboxTrait('chartpicker', 'Enable Chart Picker', '1'),
        checkboxTrait('viewpicker', 'Enable View Picker', '1'),
        visibleTrait(),
    ],
    init() {
        ensureControlIds(this);
        listenAttributes(this, ['logicalname', 'label', 'visualizationid', 'rows', 'visible'], this.renderChart);
        listenAttributes(this, ['entitylogicalname', 'viewids'], this.changedChart);
        this.changedChart();
    },
    methods: {
        renderChart() {
            this?.view?.render();
        },
        async changedChart() {
            const attr = this.getAttributes();
            if (!Helper.isEmpty(attr.entitylogicalname)) {
                setTraitText(this, 'button_entitylogicalname', attr.entitylogicalname);
                if (!Helper.isEmpty(attr.viewids)) {
                    const viewnames = await resolveViewNames(attr.entitylogicalname, attr.viewids);
                    if (viewnames) setTraitText(this, 'button_viewids', viewnames);
                }
                await this.changedChartEntityLogicalName();
            }
            this?.view?.render();
        },
        async changedChartEntityLogicalName() {
            const attr = this.getAttributes();
            if (!Helper.isEmpty(attr.entitylogicalname)) {
                const options = await Crm.GetCharts(this.getTrait('entitylogicalname')?.getValue() ?? attr.entitylogicalname);
                this.getTrait('visualizationid')?.set('options', options);
            }
        },
        getViewIds: (model) => getViewIdsXml(model.getAttributes().viewids),
        getViewId: (model) => getViewIdXml(model.getAttributes().viewids),
    },
    toFormXml(attr, model) {
        return buildControlRowXml(editor, attr, {
            classid: GUID.SUBGRID_CHART,
            rowspan: Helper.toNumberWithDefault(attr.rows, 1),
            parameters: `
                <AutoExpand>Fixed</AutoExpand>
                <ChartGridMode>Chart</ChartGridMode>
                <IsUserView>false</IsUserView>
                <IsUserChart>false</IsUserChart>
                <TargetEntityType>${Helper.escapeXml(Helper.toString(attr.entitylogicalname))}</TargetEntityType>
                ${model.getViewId(model)}
                ${model.getViewIds(model)}
                <VisualizationId>${Helper.escapeXml(Helper.toString(attr.visualizationid))}</VisualizationId>
                <EnableChartPicker>${Helper.toTrueFalse(attr.chartpicker)}</EnableChartPicker>
                <EnableViewPicker>${Helper.toTrueFalse(attr.viewpicker)}</EnableViewPicker>
            `,
            addExtraRows: true,
        });
    },
    render: {
        isError: (attr) => Helper.isEmpty(attr.logicalname?.toLowerCase()) || Helper.isEmpty(attr.entitylogicalname?.toLowerCase()) || Helper.isEmpty(attr.viewids) || Helper.isEmpty(attr.visualizationid) || Helper.isEmpty(attr.rows),
        controlText: (attr) => `CHART ${attr.entitylogicalname ?? ''} (${attr.rows ?? ''} rows)`,
        useRowsClass: true,
    },
});
