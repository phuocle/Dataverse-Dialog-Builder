import { v4 as uuidv4 } from 'uuid';
import Helper from '../../helper';
import * as Const from '../../const';

function collectChildXml(model) {
    let formXml = '';
    model.components().forEach((comp) => {
        if (!comp.is('HiddenComponent')) {
            formXml += comp.toFormXml();
        }
    });
    return formXml;
}

export function createRegionComponent({
    type,
    className,
    name,
    xmlTag,
    draggable,
    droppable,
    removable,
    defaultVisible = false,
    wrapInRow = false,
}) {
    const defaults = {
        name,
        classes: [className],
        copyable: false,
        badgable: false,
        hoverable: false,
        draggable,
        droppable,
        traits: [
            {
                type: 'text-readonly',
                name: 'id',
                label: 'Id',
                attributes: { style: Const.DisplayNone },
            },
            {
                type: 'text-readonly',
                name: 'type',
                label: 'Type',
                value: name,
            },
        ],
    };
    if (removable !== undefined) {
        defaults.removable = removable;
    }

    return {
        type,
        methods: {
            isComponent: (el) => {
                if (el?.classList?.contains(className)) {
                    return { type };
                }
                return false;
            },
            model: {
                defaults,
                init() {
                    const attr = this.getAttributes();
                    if (Helper.isEmpty(attr.id)) {
                        const next = { id: uuidv4().toUpperCase() };
                        if (defaultVisible) next.visible = '1';
                        this.addAttributes(next);
                    }
                },
                toFormXml() {
                    const attr = this.getAttributes();
                    const inner = collectChildXml(this);
                    const rowsContent = wrapInRow ? `<row>${inner}</row>` : inner;
                    return `<${xmlTag} id='{${attr.id}}'><rows>${rowsContent}</rows></${xmlTag}>`;
                },
            },
        },
    };
}

export function createCollectionComponent({
    type,
    className,
    name,
    xmlTag,
    draggable,
    droppable,
    extraDefaults = {},
}) {
    return {
        type,
        methods: {
            isComponent: (el) => {
                if (el?.classList?.contains(className)) {
                    return { type };
                }
                return false;
            },
            model: {
                defaults: {
                    name,
                    classes: [className],
                    copyable: false,
                    badgable: false,
                    hoverable: false,
                    draggable,
                    droppable,
                    ...extraDefaults,
                    traits: [
                        {
                            type: 'text-readonly',
                            name: 'type',
                            label: 'Type',
                            value: name,
                        },
                    ],
                },
                init() {},
                toFormXml() {
                    return `<${xmlTag}>${collectChildXml(this)}</${xmlTag}>`;
                },
            },
            view: {},
        },
    };
}
