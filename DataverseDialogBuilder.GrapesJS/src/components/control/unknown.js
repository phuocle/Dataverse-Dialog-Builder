import Helper from '../../helper';
export default (editor) => {
    return {
        type: 'UnknownComponent',
        methods: {
            isComponent: (el) => {
                if (el?.classList?.contains('DDBControlUnknown')) {
                    return { type: 'UnknownComponent' };
                }
                return false;
            },
            model: {
                defaults: {
                    name: 'Unknown',
                    classes: ['DDBControlUnknown'],

                    copyable: false,
                    badgable: false,
                    highlightable: false,
                    hoverable: false,
                    draggable: '.DDBSection',
                    droppable: false,
                    traits: [
                        {
                            type: 'text-readonly',
                            name: 'type',
                            label: 'Type',
                            value: 'Unknown'
                        },
                        {
                            type: 'text',
                            name: 'logicalname',
                            label: 'Logical Name (*)',
                            attributes: {
                                id: 'DDBLowercase'
                            }
                        },
                        {
                            type: 'text-readonly',
                            name: 'row',
                            label: 'Row'
                        },
                        {
                            type: 'text-readonly',
                            name: 'control_description',
                            label: 'Control Description'
                        },
                    ],
                    toolbar: [],
                },
                init() {
                    const model = this;
                    model.listenTo(model, 'change:attributes:logicalname', model.changedUnknown);
                    this?.view?.render();
                },
                changedUnknown() {
                    this?.view?.render();
                },
                toFormXml() {
                    const attr = this.getAttributes();
                    return attr.row ?? '';
                },
            },
            view: {
                onRender({ model }) {
                    const attr = model.getAttributes();
                    model.onAll((comp) => {
                        const compEl = comp.view?.el;
                        if (!compEl) return;
                        if (compEl.classList.contains('DDBControlLabel')) {
                            compEl.innerHTML = `UNKNOWN ${Helper.ShowHideLogicalName(editor, attr.logicalname)}`;
                        }
                        if (compEl.classList.contains('DDBControlControl')) {
                            compEl.textContent = 'UNKNOWN';
                        }
                    });
                    return this;
                },
            },
        },
    };
};
