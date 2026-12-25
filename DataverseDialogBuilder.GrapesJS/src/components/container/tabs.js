import { createCollectionComponent } from './baseContainer';

export default () => createCollectionComponent({
    type: 'TabsComponent',
    className: 'DDBTabs',
    name: 'Tabs',
    xmlTag: 'tabs',
    draggable: false,
    droppable: '.DDBTab',
    extraDefaults: { removable: false },
});
