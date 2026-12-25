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

const ENTITY_VIEW_TRAITS = [1, 2, 3, 4, 5].flatMap((i) => {
    const suffix = `0${i}`;
    return [
        hiddenTrait(`entitylogicalname${suffix}`, `Entity Logical Name ${suffix} (*)`),
        buttonTrait(`button_entitylogicalname${suffix}`, `Entity Logical Name ${suffix} (*)`, '&nbsp;', `trait_button_select_entity_${suffix}`),
        hiddenTrait(`viewid${suffix}`, `View Id ${suffix} (*)`),
        buttonTrait(`button_viewid${suffix}`, `View ${suffix} (*)`, '&nbsp;', `trait_button_select_viewid_${suffix}`),
    ];
});

export default (editor) => createControlComponent(editor, {
    type: 'ControlLookupComponent',
    className: 'DDBControlLookup',
    name: 'Lookup',
    supportPcf: true,
    traits: [
        ...baseControlTraits('Lookup'),
        labelTrait(),
        ...ENTITY_VIEW_TRAITS,
        checkboxTrait('disableviewpicker', 'Disable View Picker', '0'),
        checkboxTrait('disablequickfind', 'Disable Quick Find', '0'),
        checkboxTrait('disablemru', 'Disable Mru', '0'),
        checkboxTrait('autoresolve', 'Auto Resolve', '1'),
        checkboxTrait('usemainformdialogforcreate', 'Use Main Form Dialog For Create', '0'),
        checkboxTrait('usemainformdialogforedit', 'Use Main Form Dialog For Edit', '0'),
        ...standardFlagTraits(),
    ],
    init() {
        ensureControlIds(this);
        listenAttributes(this, ['logicalname', 'label', 'required', 'disabled', 'visible'], this.renderLookup);
        for (let i = 1; i <= 5; i++) {
            listenAttributes(this, [`entitylogicalname0${i}`, `viewid0${i}`], this.changedLookup);
        }
        this.changedLookup();
    },
    methods: {
        renderLookup() {
            this?.view?.render();
        },
        async getViewNames(entityLogicalName, viewidCsv) {
            if (Helper.isEmpty(entityLogicalName) || Helper.isEmpty(viewidCsv)) return '';
            const viewids = String(viewidCsv).split(',').filter(Boolean);
            if (viewids.length === 0) return '';
            const names = await Promise.all(viewids.map((id) => Crm.GetViewName(entityLogicalName, id)));
            return names.join(',');
        },
        async changedLookup() {
            const attr = this.getAttributes();
            const tasks = [];
            for (let i = 1; i <= 5; i++) {
                const entity = attr[`entitylogicalname0${i}`];
                const viewid = attr[`viewid0${i}`];
                if (!Helper.isEmpty(entity)) {
                    setTraitText(this, `button_entitylogicalname0${i}`, entity);
                    if (!Helper.isEmpty(viewid)) {
                        tasks.push(
                            this.getViewNames(entity, viewid).then((names) => {
                                if (names) setTraitText(this, `button_viewid0${i}`, names);
                            })
                        );
                    }
                }
            }
            await Promise.all(tasks);
            this?.view?.render();
        },
        getViewIds(model) {
            return `<AvailableViewIds>${Helper.escapeXml(Helper.toString(model.getAttributes().viewid01))}</AvailableViewIds>`;
        },
    },
    toFormXml(attr, model) {
        let targets = '';
        for (let i = 1; i <= 5; i++) {
            const entity = attr[`entitylogicalname0${i}`];
            const viewid = attr[`viewid0${i}`];
            if (!Helper.isEmpty(entity)) {
                const defaultView = !Helper.isEmpty(viewid)
                    ? `<DefaultViewId>${Helper.escapeXml(String(viewid).split(',')[0])}</DefaultViewId>`
                    : '';
                targets += `<TargetEntity>${defaultView}<EntityLogicalName>${Helper.escapeXml(Helper.toString(entity))}</EntityLogicalName></TargetEntity>`;
            }
        }
        return buildControlRowXml(editor, attr, {
            classid: GUID.LOOKUP,
            controlAttrs: `isrequired='${Helper.toTrueFalse(attr.required)}' disabled='${Helper.toTrueFalse(attr.disabled)}'`,
            parameters: `
                <TargetEntities>${targets}</TargetEntities>
                <DisableViewPicker>${Helper.toTrueFalse(attr.disableviewpicker)}</DisableViewPicker>
                <DisableQuickFind>${Helper.toTrueFalse(attr.disablequickfind)}</DisableQuickFind>
                <DisableMru>${Helper.toTrueFalse(attr.disablemru)}</DisableMru>
                <AutoResolve>${Helper.toTrueFalse(attr.autoresolve)}</AutoResolve>
                <useMainFormDialogForCreate>${Helper.toTrueFalse(attr.usemainformdialogforcreate)}</useMainFormDialogForCreate>
                <useMainFormDialogForEdit>${Helper.toTrueFalse(attr.usemainformdialogforedit)}</useMainFormDialogForEdit>
                ${model.getViewIds(model)}
            `,
        });
    },
    render: {
        isError: (attr) => Helper.isEmpty(attr.logicalname?.toLowerCase()) || Helper.isEmpty(attr.entitylogicalname01?.toLowerCase()) || Helper.isEmpty(attr.viewid01),
        showFlags: true,
        controlText: (attr) => {
            const entities = [1, 2, 3, 4, 5]
                .map((i) => attr[`entitylogicalname0${i}`])
                .filter((e) => !Helper.isEmpty(e))
                .map((e) => String(e).toLowerCase());
            return `LOOKUP ${entities.length > 0 ? ` ${entities.join(', ')}` : ''}`;
        },
    },
});
