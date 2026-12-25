import Helper from '../../helper';
import * as GUID from '../../guid';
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
    type: 'ControlSubgridComponent',
    className: 'DDBControlSubgrid',
    name: 'Subgrid',
    supportPcf: true,
    traits: [
        ...baseControlTraits('Subgrid'),
        labelTrait(),
        hiddenTrait('entitylogicalname', 'Entity Logical Name (*)'),
        buttonTrait('button_entitylogicalname', 'Entity Logical Name (*)', 'Select Entity Logical Name', 'trait_button_select_entity'),
        hiddenTrait('viewids', 'Views (*)'),
        buttonTrait('button_viewids', 'Views (*)', 'Select Views', 'trait_button_select_viewids'),
        { type: 'number', name: 'perpage', label: 'Records Per Page (*)', default: '5' },
        rowsTrait('5'),
        checkboxTrait('contextual', 'Enable Contextual Actions', '0'),
        checkboxTrait('quickfind', 'Enable Quick Find', '1'),
        checkboxTrait('viewpicker', 'Enable View Picker', '1'),
        visibleTrait(),
    ],
    init() {
        ensureControlIds(this);
        listenAttributes(this, ['logicalname', 'perpage', 'visible', 'rows', 'label'], this.renderSubgrid);
        listenAttributes(this, ['entitylogicalname', 'viewids'], this.changedSubgrid);
        this.changedSubgrid();
    },
    methods: {
        renderSubgrid() {
            this?.view?.render();
        },
        async changedSubgrid() {
            const attr = this.getAttributes();
            if (!Helper.isEmpty(attr.entitylogicalname)) {
                setTraitText(this, 'button_entitylogicalname', attr.entitylogicalname);
                if (!Helper.isEmpty(attr.viewids)) {
                    const viewnames = await resolveViewNames(attr.entitylogicalname, attr.viewids);
                    if (viewnames) setTraitText(this, 'button_viewids', viewnames);
                }
            }
            this?.view?.render();
        },
        getViewIds: (model) => getViewIdsXml(model.getAttributes().viewids),
        getViewId: (model) => getViewIdXml(model.getAttributes().viewids),
    },
    toFormXml(attr, model) {
        return buildControlRowXml(editor, attr, {
            classid: GUID.SUBGRID_CHART,
            rowspan: Helper.toNumberWithDefault(attr.rows, 1),
            parameters: `
                <AutoExpand>Auto</AutoExpand>
                <ChartGridMode>Grid</ChartGridMode>
                <IsUserView>false</IsUserView>
                <EnableJumpBar>false</EnableJumpBar>
                <TargetEntityType>${Helper.escapeXml(Helper.toString(attr.entitylogicalname))}</TargetEntityType>
                ${model.getViewId(model)}
                ${model.getViewIds(model)}
                <RecordsPerPage>${Helper.toNumberWithDefault(attr.perpage, 5)}</RecordsPerPage>
                <EnableContextualActions>${Helper.toTrueFalse(attr.contextual)}</EnableContextualActions>
                <EnableQuickFind>${Helper.toTrueFalse(attr.quickfind)}</EnableQuickFind>
                <EnableViewPicker>${Helper.toTrueFalse(attr.viewpicker)}</EnableViewPicker>
            `,
            addExtraRows: true,
        });
    },
    render: {
        isError: (attr) => Helper.isEmpty(attr.logicalname?.toLowerCase()) || Helper.isEmpty(attr.entitylogicalname?.toLowerCase()) || Helper.isEmpty(attr.viewids) || Helper.isEmpty(attr.perpage) || Helper.isEmpty(attr.rows),
        controlText: (attr) => `SUBGRID ${attr.entitylogicalname ?? ''} (${attr.rows ?? ''} rows)`,
        useRowsClass: true,
    },
});
